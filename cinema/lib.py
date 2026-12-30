"""Zany cinema library: Blender + Cycles building blocks shared by every shot of every video.
World rules: metres, Z up, people and vehicles face and travel along -Y, 30 fps. Everything is keyed per frame,
so any cloud machine can render any frame of a shot and get the same picture."""
import bpy, math, os, random, re, sys
import numpy as np
from mathutils import Vector, Matrix, Quaternion, Euler, noise

A = os.environ.get('A', os.path.expanduser('~/cinema/assets'))
PEOPLE = os.environ.get('PEOPLE', 'people')
FPS = 30
V = Vector


# ---------------------------------------------------------------- scene and render
def reset(w=1080, h=1920, spp=64, shutter=.5):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; r = s.render; c = s.cycles
    r.engine = 'CYCLES'; r.fps = FPS; r.resolution_x, r.resolution_y = w, h
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 5; c.transparent_max_bounces = 48   # many see-through cards in a row turn black below this; c.volume_bounces = 0
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = .5
    r.use_motion_blur = True; r.motion_blur_shutter = shutter; r.use_persistent_data = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .25
    r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96
    return s


def finish(bloom=.12, fringe=.006):
    """Light lens finish on every shot: soft bloom on highlights and a trace of colour fringe."""
    s = bpy.context.scene; s.use_nodes = True; nt = s.node_tree; nt.nodes.clear()
    a = nt.nodes.new('CompositorNodeRLayers'); g = nt.nodes.new('CompositorNodeGlare'); l = nt.nodes.new('CompositorNodeLensdist'); o = nt.nodes.new('CompositorNodeComposite')
    g.glare_type = 'BLOOM'; g.quality = 'HIGH'
    for k, v in (('Threshold', 1.2), ('Strength', bloom), ('Size', .5)):
        if k in g.inputs: g.inputs[k].default_value = v
    l.inputs['Dispersion'].default_value = fringe
    nt.links.new(a.outputs['Image'], g.inputs[0]); nt.links.new(g.outputs[0], l.inputs[0]); nt.links.new(l.outputs[0], o.inputs[0])


def link(o):
    if o.name not in bpy.context.scene.collection.all_objects: bpy.context.scene.collection.objects.link(o)
    return o


def sky(hdri='kloofendal_48d_partly_cloudy_puresky', az=40, strength=.9, sun=4.5, warm=(1, .93, .82), elev=None):
    """HDRI sky turned so its own sun sits at compass angle az (0 = +X, 90 = +Y), plus a matching hard sun lamp."""
    s = bpy.context.scene; img = bpy.data.images.load(f'{A}/hdri/{hdri}.hdr'); W, H = img.size
    px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); lum = px.reshape(H, W, 4)[:, :, :3].sum(2)
    j, i = np.unravel_index(np.argmax(lum), lum.shape); phi = (i + .5) / W * 2 * math.pi - math.pi; th = ((j + .5) / H - .5) * math.pi
    d = V((-math.cos(phi) * math.cos(th), math.sin(phi) * math.cos(th), math.sin(th)))
    w = bpy.data.worlds.new('sky'); s.world = w; w.use_nodes = True; nt = w.node_tree
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = img; m = nt.nodes.new('ShaderNodeMapping'); t = nt.nodes.new('ShaderNodeTexCoord')
    m.inputs['Rotation'].default_value[2] = math.atan2(d.y, d.x) - math.radians(az)
    nt.links.new(t.outputs['Generated'], m.inputs['Vector']); nt.links.new(m.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0])
    nt.nodes['Background'].inputs[1].default_value = strength
    el = math.radians(elev) if elev else th; a = math.radians(az); to = V((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)))
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = sun; L.angle = math.radians(.6); L.color = warm
    o = link(bpy.data.objects.new('sun', L)); o.rotation_euler = to.to_track_quat('Z', 'Y').to_euler()
    print('SKY sun elevation', round(math.degrees(th), 1), flush=True); return o


# ---------------------------------------------------------------- materials
def mat(name, color=(.5, .5, .5), rough=.5, metal=0, coat=0, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color[:3], 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat
    for k, v in kw.items(): p.inputs[k.replace('_', ' ')].default_value = v
    return m


def principled(m): return next((n for n in (m.node_tree.nodes if m.node_tree else ()) if n.type == 'BSDF_PRINCIPLED'), None)


class G:
    """Tiny node builder: g = G(tree); g.math('ADD', a, b) with sockets or numbers."""
    def __init__(s, nt): s.nt = nt
    def n(s, kind, **kw):
        x = s.nt.nodes.new(kind)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, sock)
        elif v is not None: sock.default_value = v
    def math(s, op, a, b=None, c=None, clamp=False):
        x = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)): s.put(x.inputs[i], v)
        return x.outputs[0]
    def vmath(s, op, a, b=None, scale=None):
        x = s.n('ShaderNodeVectorMath', operation=op); s.put(x.inputs[0], a); s.put(x.inputs[1], b)
        if scale is not None: s.put(x.inputs['Scale'], scale)
        return x.outputs['Value' if op in ('LENGTH', 'DOT_PRODUCT', 'DISTANCE') else 'Vector']
    def mix(s, f, a, b, blend='MIX'):
        x = s.n('ShaderNodeMix', data_type='RGBA', blend_type=blend); s.put(x.inputs[0], f); s.put(x.inputs[6], a); s.put(x.inputs[7], b); return x.outputs[2]
    def noise(s, vec, scale, detail=3, rough=.5, w=None):
        x = s.n('ShaderNodeTexNoise'); x.noise_dimensions = '3D' if w is None else '4D'; s.put(x.inputs['Vector'], vec)
        if w is not None: s.put(x.inputs['W'], w)
        x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough; return x
    def smooth(s, v, a, b):
        x = s.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); s.put(x.inputs[0], v); x.inputs[1].default_value = a; x.inputs[2].default_value = b; return x.outputs[0]
    def bump(s, h, strength=.5, dist=.01, normal=None):
        x = s.n('ShaderNodeBump'); x.inputs['Strength'].default_value = strength; x.inputs['Distance'].default_value = dist; s.put(x.inputs['Height'], h); s.put(x.inputs['Normal'], normal); return x.outputs[0]


def _img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True)
    if data: i.colorspace_settings.name = 'Non-Color'
    return i


def ground(name, tex, size=3., tint=(1, 1, 1), var=.35, bump=.02, rough=1., second=None, extra=None):
    """Scanned surface laid out in world metres (one tile = size m), with large-scale variation so tiling never shows.
    second = another scan mixed in by noise. extra(g, pos, color, rough) can paint on top and returns (color, rough)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; g = G(m.node_tree); p = principled(m); pos = g.n('ShaderNodeNewGeometry').outputs['Position']
    def scan(t, sz):
        v = g.vmath('SCALE', pos, scale=1 / sz); out = []
        for k in ('diff', 'rough', 'disp'):
            f = f'{A}/tex/{t}/{k}.jpg'
            if not os.path.exists(f): out.append(.5); continue
            x = g.n('ShaderNodeTexImage', image=_img(f, k != 'diff'), projection='BOX', projection_blend=.25); g.put(x.inputs[0], v); out.append(x.outputs[0])
        return out
    c, r, h = scan(tex, size); big = g.noise(pos, .13, 4).outputs[0]
    if second:
        c2, r2, h2 = scan(second, size * 1.37); f = g.smooth(g.noise(pos, .35, 5, .6).outputs[0], .42, .6)
        c, r, h = g.mix(f, c, c2), g.mix(f, r, r2), g.mix(f, h, h2)
    c = g.mix(1, c, (*tint, 1), 'MULTIPLY'); v = g.math('MULTIPLY_ADD', big, 2 * var, 1 - var); c = g.vmath('SCALE', c, scale=v)
    r = g.math('MULTIPLY', r, rough, clamp=True)
    if extra: c, r = extra(g, pos, c, r)
    g.put(p.inputs['Base Color'], c); g.put(p.inputs['Roughness'], r); g.put(p.inputs['Normal'], g.bump(h, 1, bump)); p.inputs['Specular IOR Level'].default_value = .03 if 'grass' in tex else .35   # grass has no pale sheen at low angles
    return m


def paint_mat(name, color=(.8, .8, .78), wear=.45, emit=0):
    """Road paint: worn through to the asphalt by noise."""
    m = mat(name, color, .55); g = G(m.node_tree); pos = g.n('ShaderNodeNewGeometry').outputs['Position']
    a = g.smooth(g.noise(pos, 9, 8, .75).outputs[0], wear - .12, wear); g.put(principled(m).inputs['Alpha'], a); return m


def haze(color=(.55, .68, .85), dist=2600, skip=()):
    """Air between camera and far things: far surfaces fade towards the horizon colour (seen by the camera only)."""
    for m in bpy.data.materials:
        if not m.node_tree or m.name in skip or m.get('haze'): continue
        o = next((n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
        if not o or not o.inputs[0].links: continue
        m['haze'] = 1; g = G(m.node_tree); src = o.inputs[0].links[0].from_socket
        f = g.math('SUBTRACT', 1, g.math('EXPONENT', g.math('DIVIDE', g.n('ShaderNodeCameraData').outputs['View Distance'], -dist)))
        f = g.math('MULTIPLY', f, g.n('ShaderNodeLightPath').outputs['Is Camera Ray']); sn = src.node; al = sn.inputs['Alpha'].links if sn.type == 'BSDF_PRINCIPLED' else sn.inputs[0].links if sn.type == 'MIX_SHADER' and sn.inputs[1].links and sn.inputs[1].links[0].from_node.type == 'BSDF_TRANSPARENT' else ()
        if al: f = g.math('MULTIPLY', f, al[0].from_socket)   # the empty part of a leaf or smoke card must not glow
        e = g.n('ShaderNodeEmission'); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = .8
        x = g.n('ShaderNodeMixShader'); g.put(x.inputs[0], f); g.put(x.inputs[1], src); g.put(x.inputs[2], e.outputs[0]); g.put(o.inputs[0], x.outputs[0])


# ---------------------------------------------------------------- geometry
def mesh(name, verts, faces, m=None, smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if uv is not None:
        l = me.uv_layers.new(); l.data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    return link(bpy.data.objects.new(name, me))


def quads(name, rects, z, m):
    """Flat rectangles (x0, x1, y0, y1) as one mesh."""
    v, f = [], []
    for x0, x1, y0, y1 in rects: n = len(v); v += [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]; f.append((n, n + 1, n + 2, n + 3))
    return mesh(name, v, f, m)


def boxes(name, B, m, bevel=0):
    """Boxes (centre xyz, size xyz) as one mesh."""
    v, f = [], []
    for (cx, cy, cz), (sx, sy, sz) in B:
        n = len(v); v += [(cx + sx * a / 2, cy + sy * b / 2, cz + sz * c / 2) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
        f += [tuple(n + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    o = mesh(name, v, f, m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    return o


def tube(name, a, b, r, m, n=16):
    a, b = V(a), V(b); q = (b - a).to_track_quat('Z', 'Y'); v = [p + q @ V((r * math.cos(k * 2 * math.pi / n), r * math.sin(k * 2 * math.pi / n), 0)) for p in (a, b) for k in range(n)]
    return mesh(name, v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, True)


def text(s, size, m, loc, rot=(0, 0, 0), extrude=.004, font=None, align='CENTER'):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.size = size; c.extrude = extrude; c.align_x = align; c.align_y = 'CENTER'
    if font: c.font = bpy.data.fonts.load(font, check_existing=True)
    c.materials.append(m); o = link(bpy.data.objects.new(s, c)); o.location = loc; o.rotation_euler = rot; return o


def terrain(name, x0, x1, y0, y1, nx, ny, hf, m):
    X = np.linspace(x0, x1, nx); Y = np.linspace(y0, y1, ny); v = [(x, y, hf(x, y)) for y in Y for x in X]
    return mesh(name, v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], m, True)


def scatter(name, objs, pts):
    """Instance objs on pts = [(x, y, z, turn, scale, which)] with geometry nodes (cheap for tens of thousands)."""
    col = bpy.data.collections.new(name + '_src')
    for i, o in enumerate(objs):
        d = bpy.data.objects.new(f'{name}_{i:03d}', o.data); d.location = 0, 0, 0; col.objects.link(d)
        for ms in o.modifiers: pass
    p = np.array(pts, np.float32); me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set('co', p[:, :3].ravel())
    for k, c, t in (('turn', 3, 'FLOAT'), ('sz', 4, 'FLOAT'), ('which', 5, 'INT')): me.attributes.new(k, t, 'POINT').data.foreach_set('value', p[:, c].astype(np.int32 if t == 'INT' else np.float32))
    ob = link(bpy.data.objects.new(name, me)); ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); g = G(ng)
    gi, go = g.n('NodeGroupInput'), g.n('NodeGroupOutput'); ci = g.n('GeometryNodeCollectionInfo'); ci.inputs[0].default_value = col; ci.inputs[1].default_value = True; ci.inputs[2].default_value = True
    def at(k, t): x = g.n('GeometryNodeInputNamedAttribute', data_type=t); x.inputs[0].default_value = k; return x.outputs[0]
    ip = g.n('GeometryNodeInstanceOnPoints'); cx = g.n('ShaderNodeCombineXYZ'); g.put(cx.inputs[2], at('turn', 'FLOAT'))
    g.put(ip.inputs['Points'], gi.outputs[0]); g.put(ip.inputs['Instance'], ci.outputs[0]); ip.inputs['Pick Instance'].default_value = True
    g.put(ip.inputs['Instance Index'], at('which', 'INT')); g.put(ip.inputs['Rotation'], cx.outputs[0]); g.put(ip.inputs['Scale'], at('sz', 'FLOAT')); g.put(go.inputs[0], ip.outputs[0])
    ob.modifiers.new('scatter', 'NODES').node_group = ng; return ob


# ---------------------------------------------------------------- library assets
def ph(name, pattern='.'):
    """Objects of a Poly Haven model whose name matches pattern (not linked to the scene; use with scatter or link)."""
    with bpy.data.libraries.load(f'{A}/ph/{name}/{name}.blend') as (s, d): d.objects = [o for o in s.objects if re.search(pattern, o)]
    return sorted((o for o in d.objects if o), key=lambda o: o.name)


def glb(name, drop='^$'):
    """Import a .glb, flatten its hierarchy, drop objects whose name or material matches drop. Returns mesh objects."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{A}/obj/{name}.glb'); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    out = []
    for o in new:
        if o.type == 'MESH' and not re.search(drop, o.name) and not any(s.material and re.search(drop, s.material.name) for s in o.material_slots):
            if o.data.users > 1: o.data = o.data.copy()
            M = o.matrix_world.copy(); o.parent = None; o.animation_data_clear(); o.data.transform(M); o.matrix_world = Matrix()
            if M.determinant() < 0: o.data.flip_normals()
            out.append(o)
    for o in new:
        if o not in out: bpy.data.objects.remove(o)
    return out


def coords(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)


def join(obs, name):
    with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    obs[0].name = name; return obs[0]


class Car:
    """A vehicle: body on springs + four wheels that spin with distance, brakes with nose dive, faces -Y.
    tyre = pattern (object or material name) of the rubber, used to find the hubs; wheel = everything that turns."""
    def __init__(s, name, length, turn=0, drop='^$', tyre='(?i)tire|tyre', wheel='(?i)tire|tyre|rim|wheel', recolor={}, faces=450000):
        obs = glb(name, drop); R = Matrix.Rotation(math.radians(turn), 4, 'Z')
        for o in obs: o.data.transform(R)
        P = np.concatenate([coords(o) for o in obs]); lo, hi = P.min(0), P.max(0); k = length / (hi[1] - lo[1]); T = Matrix.Scale(k, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))
        for o in obs: o.data.transform(T); c = coords(o); print('  PART', name, o.name, c.min(0).round(2), c.max(0).round(2), len(o.data.polygons), [sl.material.name for sl in o.material_slots if sl.material], flush=True)
        for m in {sl.material for o in obs for sl in o.material_slots if sl.material}:
            for pat, fn in recolor.items():
                if re.search(pat, m.name): fn(m)
        hit = lambda o, pat: re.search(pat, o.name) or any(sl.material and re.search(pat, sl.material.name) for sl in o.material_slots)
        TY = np.concatenate([coords(o) for o in obs if hit(o, tyre)] or [np.zeros((0, 3))]); hubs = []
        for sx in (-1, 1):
            for sy in (-1, 1):
                q = TY[(TY[:, 0] * sx > .3) & (TY[:, 1] * sy > .5)]
                if len(q): a, b = q.min(0), q.max(0); hubs.append(((a + b) / 2, (b[2] - a[2]) / 2, a[0], b[0]))
        s.root = link(bpy.data.objects.new(name, None)); s.sprung = link(bpy.data.objects.new(name + '_s', None)); s.sprung.parent = s.root; s.wheels = []; body, parts = [], [[] for _ in hubs]
        for o in obs:
            if not hit(o, wheel) or not hubs: body.append(o); continue
            n = len(o.data.polygons); fc = np.empty(n * 3, np.float32); o.data.polygons.foreach_get('center', fc); fc = fc.reshape(-1, 3); which = np.full(n, -1)
            for i, (h, r, xa, xb) in enumerate(hubs): which[(np.hypot(fc[:, 1] - h[1], fc[:, 2] - h[2]) < r * 1.03) & (fc[:, 0] > xa - .06) & (fc[:, 0] < xb + .06)] = i
            for i in range(-1, len(hubs)):
                if not (which == i).any(): continue
                me = o.data.copy(); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[j] for j in np.nonzero(which != i)[0]], context='FACES'); bm.to_mesh(me); bm.free()
                x = link(bpy.data.objects.new(o.name + f'_{i}', me)); (body if i < 0 else parts[i]).append(x)
            bpy.data.objects.remove(o)
        b = join(body, name + '_body'); b.parent = s.sprung; s.body = b; nf = len(b.data.polygons)
        if nf > faces: d = b.modifiers.new('d', 'DECIMATE'); d.ratio = faces / nf
        for (h, r, _, _), v in zip(hubs, parts):
            o = join(v, f'{name}_w{len(s.wheels)}'); o.data.transform(Matrix.Translation(-V(h))); o.location = h; o.parent = s.root; s.wheels.append((o, r)); nf = len(o.data.polygons)
            if nf > faces / 8: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = faces / 8 / nf
        s.length = length; print('CAR', name, 'wheels', len(s.wheels), [round(float(r), 2) for _, r in s.wheels], flush=True)
    def key(s, f, x, y, dive=0, spun=None, turn=0, z=0):
        s.root.location = x, y, z; s.root.rotation_euler = 0, 0, turn; s.sprung.rotation_euler = math.radians(dive), 0, 0; s.sprung.location = 0, 0, -.012 * abs(dive)
        for o, k in ((s.root, 'location'), (s.root, 'rotation_euler'), (s.sprung, 'location'), (s.sprung, 'rotation_euler')): o.keyframe_insert(k, frame=f)
        d = -y if spun is None else spun
        for w, r in s.wheels: w.rotation_euler = d / r, 0, 0; w.keyframe_insert('rotation_euler', frame=f)


def carpaint(color, flake=.35):
    """Two-layer car paint with a clear coat; use in Car(recolor={'Paint': carpaint((r, g, b))})."""
    def fn(m):
        nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); g = G(nt); g.put(o.inputs[0], p.outputs[0])
        p.inputs['Base Color'].default_value = (*color, 1); p.inputs['Metallic'].default_value = flake; p.inputs['Roughness'].default_value = .38; p.inputs['Coat Weight'].default_value = 1; p.inputs['Coat Roughness'].default_value = .03
    return fn


def tinted(m):
    """Dark window glass: reflects the sky, hides that nobody drives."""
    carpaint((.006, .007, .008), 0)(m); principled(m).inputs['Roughness'].default_value = .06


# ---------------------------------------------------------------- people and motion capture
class Clip:
    """A CMU motion-capture run (.bvh) turned into a perfect loop in metres, travelling along -Y."""
    def __init__(s, name, pmin=.5, pmax=1.):
        L = open(f'{A}/mocap/{name}.bvh').read().split('\n'); s.J, s.P, s.O, ch, st = [], [], [], [], []; i = 0
        while not L[i].startswith('MOTION'):
            w = L[i].split()
            if w and w[0] in ('ROOT', 'JOINT', 'End'):
                s.J.append(w[1] if w[0] != 'End' else s.J[st[-1]] + '_end'); s.P.append(st[-1] if st else -1); s.O.append(None); ch.append([]); cur = len(s.J) - 1
            elif w and w[0] == '{': st.append(cur)
            elif w and w[0] == '}': st.pop()
            elif w and w[0] == 'OFFSET': s.O[st[-1]] = np.array(list(map(float, w[1:4])))
            elif w and w[0] == 'CHANNELS': ch[st[-1]] = w[2:]
            i += 1
        s.dt = float(L[i + 2].split()[2]); D = np.array([list(map(float, x.split())) for x in L[i + 3:] if x.strip()]); F = len(D); s.F = F; s.name = name
        ax = {'X': 0, 'Y': 1, 'Z': 2}; k = 0; R = np.zeros((F, len(s.J), 3, 3)); X = np.zeros((F, len(s.J), 3)); C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)
        for j in range(len(s.J)):
            M = np.tile(np.eye(3), (F, 1, 1)); T = np.tile(s.O[j], (F, 1))
            for c in ch[j]:
                v = D[:, k]; k += 1
                if c.endswith('position'): T[:, ax[c[0]]] = v if s.P[j] < 0 else T[:, ax[c[0]]] + v
                else:
                    a = np.radians(v); m = np.zeros((F, 3, 3)); q = ax[c[0]]; u, w_ = (q + 1) % 3, (q + 2) % 3; m[:, q, q] = 1; m[:, u, u] = m[:, w_, w_] = np.cos(a); m[:, w_, u] = np.sin(a); m[:, u, w_] = -np.sin(a); M = M @ m
            p = s.P[j]
            if p < 0: R[:, j], X[:, j] = M, T
            else: R[:, j] = R[:, p] @ M; X[:, j] = X[:, p] + np.einsum('fij,fj->fi', R[:, p], T)
        R = C @ R @ C.T; X = X @ C.T; s.ix = {n: j for j, n in enumerate(s.J)}
        leg = lambda f: np.linalg.norm(X[f, s.ix['LeftLeg']] - X[f, s.ix['LeftUpLeg']]) + np.linalg.norm(X[f, s.ix['LeftFoot']] - X[f, s.ix['LeftLeg']]); s.leg = leg(0)
        s.T = R[0].copy(); s.X0 = X[0]; m = .9 / s.leg; s.m = m; X = X * m   # T-pose in frame 0; metres for a 0.9 m leg
        d = X[-1, 0] - X[5, 0]; a = math.atan2(-d[1], -d[0]) ; a = math.atan2(d[1], d[0]); r = -math.pi / 2 - a; Z = np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1]])
        s.R = Z @ R; s.X = X @ Z.T; s.turned = abs(math.degrees(r)); fps = 1 / s.dt; f0 = int(.15 * fps)
        body = (s.X - s.X[:, :1])[:, [s.ix[n] for n in ('LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'Head')]].reshape(F, -1); best = (9e9,)
        vel = np.gradient(s.X[:, 0, 1]) * fps
        for p in range(int(pmin * fps), min(int(pmax * fps), F - f0 - 2), 2):
            e = np.linalg.norm(body[f0 + p:] - body[f0:F - p], axis=1); sp = np.array([-(s.X[j + p, 0, 1] - s.X[j, 0, 1]) / (p * s.dt) for j in range(f0, F - p)]); score = e * (1 + .15 * (sp.max() - sp)); j = int(np.argmin(score))
            if score[j] < best[0]: best = (score[j], f0 + j, p, e[j], sp[j])
        _, s.a, s.p, s.err, s.speed = best; s.period = s.p * s.dt; s.stride = s.speed * s.period
        s.mean = []   # average pose, used to push a jog towards a full sprint (power > 1)
        for n in range(len(s.J)):
            q0 = Matrix(s.R[s.a, n]).to_quaternion(); acc = np.zeros(4)
            for f in range(s.a, s.a + s.p, 4): q = Matrix(s.R[f, n]).to_quaternion(); acc += np.array(q if q.dot(q0) >= 0 else -q)
            s.mean.append(Quaternion(acc / np.linalg.norm(acc)))
    def at(s, u, power=None):
        """Loop phase u (any number) to world rotations per joint and pelvis offset (sway, height)."""
        u %= 1; b = .25; f = s.a + u * s.p; w = max(0, (u - 1 + b) / b); w = w * w * (3 - 2 * w)
        def get(f):
            f = min(max(f, 1), s.F - 1.001); i = int(f); t = f - i; return i, t
        i, t = get(f); j, t2 = get(f - s.p); Q = []
        for n in range(len(s.J)):
            q = Matrix(s.R[i, n]).to_quaternion().slerp(Matrix(s.R[i + 1, n]).to_quaternion(), t)
            if w > 0: q = q.slerp(Matrix(s.R[j, n]).to_quaternion().slerp(Matrix(s.R[j + 1, n]).to_quaternion(), t2), w)
            k = (power or {}).get(re.sub('Left|Right', '', s.J[n]), 1)
            if k != 1: d = s.mean[n].inverted() @ q; d = d if d.w >= 0 else -d; ax, an = d.to_axis_angle(); q = s.mean[n] @ Quaternion(ax, an * k)
            Q.append(q)
        pos = lambda i, t: s.X[i, 0] * (1 - t) + s.X[i + 1, 0] * t
        A_, B_ = pos(i, t), pos(j, t2); x = A_[0] * (1 - w) + B_[0] * w; z = A_[2] * (1 - w) + B_[2] * w; fw = -(A_[1] - s.X[s.a, 0, 1]) * (1 - w) - (B_[1] - s.X[s.a, 0, 1] - s.stride) * w
        return Q, x - s.X[s.a:s.a + s.p, 0, 0].mean(), z, fw   # fw = metres travelled inside this loop


class Take(Clip):
    """A captured action played once: u is the time in seconds. The person faces -Y at time ref; use pose(..., travel=True) so feet stay planted."""
    def __init__(s, name, ref=.5):
        super().__init__(name); s.stride = 0.; i = min(int(ref / s.dt) + 1, s.F - 1); h = s.ix['Hips']; d = (s.R[i, h] @ s.T[h].T) @ np.array((0, -1., 0)); r = -math.pi / 2 - math.atan2(d[1], d[0]); Z = np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1]]); s.R = Z @ s.R; s.X = s.X @ Z.T; s.o = s.X[i, 0].copy(); s.dur = (s.F - 3) * s.dt
    def at(s, u, power=None):
        f = min(max(u / s.dt, 1), s.F - 2.001); i = int(f); t = f - i; p = s.X[i, 0] * (1 - t) + s.X[i + 1, 0] * t
        return [Matrix(s.R[i, n]).to_quaternion().slerp(Matrix(s.R[i + 1, n]).to_quaternion(), t) for n in range(len(s.J))], p[0] - s.o[0], p[2], s.o[1] - p[1]


ALIGN = {'upperarm01': 'lowerarm01', 'lowerarm01': 'wrist', 'upperleg01': 'lowerleg01', 'lowerleg01': 'foot'}
SRC = {'root': 'Hips', 'spine05': 'LowerBack', 'spine03': 'Spine', 'spine01': 'Spine1', 'neck01': 'Neck', 'neck03': 'Neck1', 'head': 'Head'}
for sd, S_ in (('L', 'Left'), ('R', 'Right')):
    for b, j in (('clavicle', 'Shoulder'), ('upperarm01', 'Arm'), ('lowerarm01', 'ForeArm'), ('wrist', 'Hand'), ('upperleg01', 'UpLeg'), ('lowerleg01', 'Leg'), ('foot', 'Foot'), ('toe', 'ToeBase')): SRC[f'{b}.{sd}'] = S_ + j


class Person:
    """A character from people/<name>.blend with retargeted motion, wind on clothes and face controls."""
    def __init__(s, name, hide='teeth|tongue'):
        with bpy.data.libraries.load(f'{PEOPLE}/{name}.blend') as (a, b): b.objects = [o for o in a.objects if o != 'floor']
        s.obs = [link(o) for o in b.objects if o]; s.rig = next(o for o in s.obs if o.type == 'ARMATURE'); s.body = next((o for o in s.obs if o.type == 'MESH' and (o.get('eye') or o.name == name)), None)
        s.parts = [o for o in s.obs if o.type in ('MESH', 'CURVES')]; B = s.rig.data.bones; s.rest = {b.name: b.matrix_local.to_3x3() for b in B}; s.order = [b for b in B]; bpy.context.view_layer.update()
        for o in s.obs:
            if o.type == 'MESH' and re.search(hide, o.name): o.hide_render = True
        s.src = {b.name: SRC.get(b.name) or (SRC.get('toe.' + b.name[-1]) if re.match(r'toe\d-1\.', b.name) else None) for b in B}; s.al = {}
        s.tuck()
        s.legs = sum((B[f'{a}.L'].head_local - B[f'{b}.L'].head_local).length for a, b in (('upperleg01', 'lowerleg01'), ('lowerleg01', 'foot'))) * s.rig.scale.x; s.lift = 0; s.name = name; s.power = None
    def tuck(s, pat='short|tshirt|tank|worksuit|casualsuit', edge=.07):
        """Remove skin that lies under clothes (except near hems), so it can never poke through while moving."""
        from mathutils.bvhtree import BVHTree; from mathutils.kdtree import KDTree
        if not s.body: return
        def rest(o):
            c = coords(o); K = o.data.shape_keys
            if K:
                b = K.key_blocks[0]; get = lambda k: (lambda a: (k.data.foreach_get('co', a), a.reshape(-1, 3))[1])(np.empty(len(c) * 3, np.float32)); c = get(b)
                for k in K.key_blocks[1:]:
                    if abs(k.value) > 1e-4 and not k.mute: c = c + k.value * (get(k) - get(k.relative_key))
            return c
        c = rest(s.body); N = 13380; me = s.body.data; nr = np.zeros((len(c), 3)); hid = set()
        for p in me.polygons:
            v = p.vertices
            if max(v) < N: q = c[list(v)]; nr[list(v)] += np.cross(q[2] - q[0], q[-1] - q[1])
        for o in s.parts:
            if o.type != 'MESH' or not re.search(pat, o.name): continue
            g = rest(o); T = BVHTree.FromPolygons([V(p) for p in g], [tuple(p.vertices) for p in o.data.polygons]); n = {}
            for p in o.data.polygons:
                for e in p.edge_keys: n[e] = n.get(e, 0) + 1
            rim = sorted({i for e, k in n.items() if k == 1 for i in e}); kd = KDTree(len(rim)); [kd.insert(V(g[i]), i) for i in rim]; kd.balance()
            lo, hi = g.min(0) - .02, g.max(0) + .02
            for i in np.nonzero(((c[:N] > lo) & (c[:N] < hi)).all(1))[0]:
                d = V(nr[i]).normalized(); p = V(c[i])
                if T.ray_cast(p - d * .03, d, .11)[0] and kd.find(p)[2] > edge: hid.add(int(i))
        vg = s.body.vertex_groups.new(name='tucked'); vg.add(sorted(hid), 1, 'REPLACE'); m = s.body.modifiers.new('tucked', 'MASK'); m.vertex_group = 'tucked'; m.invert_vertex_group = True; print('TUCK', s.body.name, len(hid), flush=True)
    def part(s, pat): return next(o for o in s.parts if re.search(pat, o.name))
    def _align(s, clip):
        """Minimal turn that brings each limb from our rest pose to the capture's T-pose."""
        B = s.rig.data.bones; s.al = {}
        for b in B:
            j = s.src[b.name]
            if not j: continue
            k, _, sd = b.name.partition('.'); q = Quaternion()
            if k in ALIGN:
                d = (B[f'{ALIGN[k]}.{sd}'].head_local - b.head_local).normalized(); jj = clip.ix[j]; c = clip.J.index({'Arm': 'ForeArm', 'ForeArm': 'Hand', 'UpLeg': 'Leg', 'Leg': 'Foot'}[re.sub('Left|Right', '', j)].join(['Left' if sd == 'L' else 'Right', ''])); t = V(clip.X0[c] - clip.X0[jj]).normalized(); q = d.rotation_difference(t)
            elif k == 'wrist': q = s.al[f'lowerarm01.{sd}']
            s.al[b.name] = q
        s.inv = [Matrix(clip.T[n]).to_quaternion().inverted() for n in range(len(clip.J))]; s.clip = clip
    def pose(s, f, clip, u, x=0, y=0, z=0, lean=0, yaw=0, fist=30, tweak=None, travel=False, power=None, level=True, aimed=None):
        """Key the pose at loop phase u. travel=True adds the capture's own movement within the loop (planted feet)."""
        if getattr(s, 'clip', None) is not clip: s._align(clip)
        Q, sx, h, fw = clip.at(u, power or s.power); k = s.legs / .9; pb = s.rig.pose.bones; W = {}; extra = Euler((0, 0, yaw)).to_quaternion() @ Euler((math.radians(lean), 0, 0)).to_quaternion(); s.up = extra; hq = Quaternion()
        if level and 'head' in s.rest and s.src['head']:   # sprint captures throw the chin up: bring the gaze back to the horizon, half of it in the neck
            i = clip.ix[s.src['head']]; d = (extra @ Q[i] @ s.inv[i] @ s.al['head']) @ V((0, -1, 0)); pitch = math.atan2(d.z, math.hypot(d.x, d.y)); hq = Quaternion(V((d.x, d.y, 0)).cross(V((0, 0, 1))).normalized(), .15 * pitch - math.radians(4) - pitch)
        for b in s.order:
            n = b.name; R0 = s.rest[n]; p = b.parent; base = (W[p.name] @ (s.rest[p.name].transposed() @ R0)) if p else R0; j = s.src[n]
            if j: i = clip.ix[j]; w = (extra @ Q[i] @ s.inv[i] @ s.al[n]).to_matrix() @ R0
            else: w = base
            if fist and re.match(r'finger[2-5]-', n): w = w @ Matrix.Rotation(math.radians(fist * (1.35 if '-1.' not in n else 1)), 3, 'X')
            elif fist and re.match(r'finger1-[23]', n): w = w @ Matrix.Rotation(math.radians(fist * .6), 3, 'X')
            if tweak and n in tweak: w = (tweak[n].to_matrix() @ w)
            if aimed and n in aimed: c = ALIGN.get(n[:-2]); d = (w @ R0.transposed()) @ ((s.rig.data.bones[f'{c}{n[-2:]}'].head_local - b.head_local) if c else (b.tail_local - b.head_local)); w = d.rotation_difference(V(aimed[n])).to_matrix() @ w   # hold a limb in a fixed direction
            if hq.angle and (n == 'head' or n.startswith('neck')) and j: w = (hq if n == 'head' else Quaternion().slerp(hq, .5)).to_matrix() @ w
            W[n] = w
            if j or n.startswith('finger') or (tweak and n in tweak):
                q = (base.transposed() @ w).to_quaternion(); o = pb[n]; o.rotation_mode = 'QUATERNION'
                if o.rotation_quaternion.dot(q) < 0: q.negate()
                o.rotation_quaternion = q; o.keyframe_insert('rotation_quaternion', frame=f)
        s.rig.location = x + sx * k, y - ((fw + math.floor(u) * clip.stride) * k if travel else 0), z + s.lift; hip = s.rig.data.bones['root'].head_local.z * s.rig.scale.z
        s.rig.location.z += h * k - hip - s.h0(clip); s.rig.keyframe_insert('location', frame=f)
    def h0(s, clip): return 0
    def aim(s, f, dirs, twist={}, fist=12):
        """Key a posed body: dirs = {bone: direction in the rig's own standing space}; the rest follows its parent."""
        B = s.rig.data.bones; pb = s.rig.pose.bones; W = {}; nxt = {**ALIGN, 'foot': None, 'clavicle': 'upperarm01'}
        for b in s.order:
            n = b.name; R0 = s.rest[n]; p = b.parent; base = (W[p.name] @ (s.rest[p.name].transposed() @ R0)) if p else R0; w = base
            if n in dirs:
                k, _, sd = n.partition('.'); d0 = (base @ R0.transposed()) @ ((B[f'{nxt[k]}.{sd}'].head_local - b.head_local) if nxt.get(k) else (b.tail_local - b.head_local)).normalized(); w = d0.rotation_difference(V(dirs[n]).normalized()).to_matrix() @ base
            if n in twist: w = twist[n].to_matrix() @ w
            if fist and re.match(r'finger[1-5]-', n): w = w @ Matrix.Rotation(math.radians(fist), 3, 'X')
            W[n] = w; q = (base.transposed() @ w).to_quaternion(); o = pb[n]
            if n in dirs or n in twist or n.startswith('finger'):
                o.rotation_mode = 'QUATERNION'
                if o.rotation_quaternion.dot(q) < 0: q.negate()
                o.rotation_quaternion = q; o.keyframe_insert('rotation_quaternion', frame=f)
    def ground(s, clip, shoes='shoe|sneaker', n=12):
        """Measure the lowest shoe point over the loop and lift the whole run so it just touches the ground."""
        s.lift = 0; o = s.part(shoes); o.hide_viewport = False; lo = []
        for i in range(n): s.pose(1, clip, i / n); bpy.context.scene.frame_set(1); d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = d.to_mesh(); a = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', a); lo.append((d.matrix_world @ V((0, 0, a.reshape(-1, 3)[:, 2].min()))).z); d.to_mesh_clear()
        s.lift = -float(np.percentile(lo, 10)); s.low = lo; s.rig.animation_data_clear()
        for b in s.rig.pose.bones: b.rotation_quaternion = 1, 0, 0, 0
        return s.lift
    def face(s, **units):
        """Set face muscles (ARKit names) on skin, brows, lashes together, e.g. browDownLeft=.6."""
        for o in s.parts:
            if o.type == 'MESH' and o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks:
                    for u, v in units.items():
                        if kb.name.lower().endswith(u.lower()): kb.value = v; kb.slider_min = -1
    def fast(s, on):
        """Hide skin and clothes while keying motion (much faster)."""
        for o in s.parts: o.hide_viewport = on


def flutter(o, amp=.012, scale=9, freq=7, loose=.004, weight=None, stream=.6, slow=1., wind=(0, 1, 0), fold=.004, detail=2, stretch=(1, 1, 1)):
    """Wind on cloth or skin: ripples run along the wind, strongest where weight(rest position) is high. loose = overall
    puff in metres, fold = still wrinkles. Pure function of time, so frames can be rendered in any order."""
    o.add_rest_position_attribute = True; n = len(o.data.vertices); c = coords(o); w = np.ones(n) if weight is None else weight if isinstance(weight, np.ndarray) else np.array([weight(V(p)) for p in c]); vg = o.vertex_groups.get('wind') or o.vertex_groups.new(name='wind')
    for i, x in enumerate(w): vg.add([i], float(min(max(x, 0), 1)), 'REPLACE')
    ng = bpy.data.node_groups.new('wind', 'GeometryNodeTree'); ng.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); g = G(ng)
    gi, go = g.n('NodeGroupInput'), g.n('NodeGroupOutput'); at = lambda k, t: (lambda x: (setattr(x.inputs[0], 'default_value', k), x.outputs[0])[1])(g.n('GeometryNodeInputNamedAttribute', data_type=t))
    P, w_ = at('rest_position', 'FLOAT_VECTOR'), at('wind', 'FLOAT'); T = g.math('MULTIPLY', g.n('GeometryNodeInputSceneTime').outputs[0], slow); wd = V(wind).normalized()
    drift = g.vmath('SCALE', tuple(-wd * stream), scale=T); mv = g.vmath('MULTIPLY', g.vmath('ADD', P, drift), stretch); a = g.noise(mv, scale, detail, .45, g.math('MULTIPLY', T, freq)); b = g.noise(P, scale * 1.7, 3, .55)
    N = g.n('GeometryNodeInputNormal').outputs[0]; s1 = g.math('MULTIPLY', g.math('SUBTRACT', a.outputs[0], .5), 2 * amp * 2.2); s2 = g.math('MULTIPLY', g.math('SUBTRACT', b.outputs[0], .35), fold * 2)
    k = g.math('ADD', g.math('MULTIPLY', w_, g.math('ADD', s1, loose)), s2); off = g.vmath('SCALE', N, scale=k); back = g.vmath('SCALE', tuple(wd), scale=g.math('MULTIPLY', w_, g.math('MULTIPLY', a.outputs[0], amp)))
    sp = g.n('GeometryNodeSetPosition'); g.put(sp.inputs['Geometry'], gi.outputs[0]); g.put(sp.inputs['Offset'], g.vmath('ADD', off, back)); g.put(go.inputs[0], sp.outputs[0])
    m = o.modifiers.new('wind', 'NODES'); m.node_group = ng; ob = o.modifiers; i = next((i for i, x in enumerate(ob) if x.type == 'ARMATURE'), 0); ob.move(len(ob) - 1, len(ob) - 1); return m


# ---------------------------------------------------------------- camera
class Cam:
    def __init__(s, lens=35, f=4., clip=(.03, 60000)):
        c = bpy.data.cameras.new('cam'); s.o = link(bpy.data.objects.new('cam', c)); bpy.context.scene.camera = s.o; c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_start, c.clip_end = clip; c.dof.use_dof = True; c.dof.aperture_fstop = f; s.o.rotation_mode = 'QUATERNION'
    def key(s, f, loc, look, roll=0, lens=None, focus=None, shake=0, rate=1.):
        loc, look = V(loc), V(look); t = f / FPS * rate * 6
        if shake: n = lambda a: noise.noise(V((t, a, 0))); loc = loc + V((n(1.3), n(5.1), n(9.7))) * shake; look = look + V((n(13.3), n(17.1), n(21.7))) * shake * .7
        q = (look - loc).to_track_quat('-Z', 'Y') @ Quaternion((0, 0, 1), math.radians(roll)); o = s.o
        if o.rotation_quaternion.dot(q) < 0: q.negate()
        o.location, o.rotation_quaternion = loc, q; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
        if lens: o.data.lens = lens; o.data.keyframe_insert('lens', frame=f)
        o.data.dof.focus_distance = (V(focus) - loc).length if focus is not None else (look - loc).length; o.data.dof.keyframe_insert('focus_distance', frame=f)


class Tag:
    """Words standing in the scene that always face the camera; pops in at f0."""
    def __init__(s, cam, words, size, color=(1, 1, 1), f0=1, f1=99999, font=None):
        import fx; s.cam = cam; s.o = fx.label(words, size, color, font=font); s.f0, s.f1 = f0, f1
    def key(s, f, p):
        k = 0 if f < s.f0 or f > s.f1 + 3 else min(1.12 * ease((f - s.f0 + 1) / 4), 1.12) - .12 * ease((f - s.f0 - 3) / 3) if f <= s.f1 else 1 - (f - s.f1) / 3; q = s.cam.o.rotation_quaternion.copy()
        if s.o.rotation_quaternion.dot(q) < 0: q.negate()
        s.o.location = p; s.o.rotation_quaternion = q; s.o.scale = (max(k, 0),) * 3
        for a in ('location', 'rotation_quaternion', 'scale'): s.o.keyframe_insert(a, frame=f)


def key(o, f, **kw):
    for k, v in kw.items(): setattr(o, k, v); o.keyframe_insert(k, frame=f)


def linear():
    """Straight interpolation between per-frame keys (motion blur samples between frames)."""
    for a in bpy.data.actions:
        for l in a.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for c in cb.fcurves:
                        if 'hide' in c.data_path: continue
                        for k in c.keyframe_points: k.interpolation = 'LINEAR'
                        c.extrapolation = 'CONSTANT'


def ease(t, a=0, b=1):
    t = min(max((t - a) / (b - a), 0), 1); return t * t * (3 - 2 * t)


def lerp(a, b, t): return V(a).lerp(V(b), t) if not isinstance(a, (int, float)) else a + (b - a) * t


class CarFile:
    """A prepared vehicle from cars/<name>.blend (made by cars.py): body on springs plus four turning wheels."""
    key = Car.key
    def __init__(s, name):
        with bpy.data.libraries.load(f'{PEOPLE}/car_{name}.blend') as (a, b): b.objects = a.objects
        obs = [link(o) for o in b.objects if o]; s.root = next(o for o in obs if o.get('role') == 'root'); s.sprung = next(o for o in obs if o.get('role') == 'sprung'); s.wheels = [(o, o['r']) for o in obs if o.get('role') == 'wheel']; s.body = next(o for o in obs if o.get('role') == 'body'); s.length = s.root['len']
        for w, r in s.wheels:   # some models stand with the front wheels steered: straighten them, or they wobble when they turn
            c = coords(w); q = c[np.hypot(c[:, 1], c[:, 2]) > .8 * r]; A_ = np.radians(np.arange(-45, 45.5, .5)); a = float(A_[np.argmin([np.ptp(q[:, 0] * math.cos(t) - q[:, 1] * math.sin(t)) for t in A_])])
            if abs(a) > .02: w.data.transform(Matrix.Rotation(a, 4, 'Z')); c = coords(w); w.data.transform(Matrix.Translation((-(c[:, 0].min() + c[:, 0].max()) / 2, 0, 0))); print('WHEEL', name, w.name, 'straightened', round(math.degrees(a), 1), flush=True)


def touchdown(clip, side='Left', n=96):
    """Loop phases (start, end) of one foot's ground contact."""
    j = clip.ix[side + 'ToeBase']; f = [min(int(clip.a + i / n * clip.p), clip.F - 1) for i in range(n)]; z = np.array([clip.X[k, j, 2] for k in f]); low = z < np.percentile(z, 5) + .035
    i0 = next(i for i in range(n) if low[i] and not low[i - 1]); m = i0
    while low[m % n] and m < i0 + n: m += 1
    return i0 / n, m / n


def cloth_weight(o, base=.3):
    """Wind strength on a garment: free hems and the lee side move most, chest and shoulders least."""
    c = coords(o); lo, hi = c.min(0), c.max(0)
    def w(p): z = (p.z - lo[2]) / (hi[2] - lo[2]); b = ease((p.y - lo[1]) / (hi[1] - lo[1]), .25, .8); return (base + (1 - base) * b) * (1 - .75 * ease(z, .35, 1)) + .25 * ease(abs(p.x) / max(hi[0], .01), .7, 1)
    return w


def swap(objs, times):
    """Show exactly one of objs at a time: times[i] = first frame of objs[i]."""
    for i, o in enumerate(objs):
        for k, f in enumerate(times): o.hide_render = k != i; o.keyframe_insert('hide_render', frame=f)
        o.hide_render = i != 0; o.keyframe_insert('hide_render', frame=-5) if times[0] > -5 else None
        for a in [o.animation_data.action]:
            for l in a.layers:
                for st in l.strips:
                    for cb in st.channelbags:
                        for c in cb.fcurves:
                            for p in c.keyframe_points: p.interpolation = 'CONSTANT'
