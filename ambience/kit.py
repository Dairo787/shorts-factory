"""Small low-poly kit for Blender: flat meshes, chunky nearest-pixel textures, light groups."""
import bpy, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Euler
TEX = os.path.expanduser('~/amb/tex'); ROOT = None; rnd = random.Random(7); _img = {}; _mat = {}
VGRAIN = {'oak_veneer_01', 'wood_table_001', 'pine_bark', 'wood_floor', 'brown_planks_03'}   # textures whose grain runs up and down
V = Vector

def reset():
    global ROOT
    _img.clear(); _mat.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); ROOT = bpy.context.scene.collection

def img_np(name, a):
    """a: h x w x 3|4 floats 0..1 sRGB, row 0 = top."""
    a = np.asarray(a, np.float32); h, w = a.shape[:2]
    if a.shape[2] == 3: a = np.dstack([a, np.ones((h, w), np.float32)])
    im = bpy.data.images.new(name, w, h, alpha=True); im.pixels.foreach_set(a[::-1].ravel()); im.pack(); return im

def img_tex(name, px):
    k = (name, px)
    if k not in _img:
        im = bpy.data.images.load(f'{TEX}/{name}.jpg'); im = im.copy(); im.scale(px, px); im.pack(); _img[k] = im
    return _img[k]

def mat(name, tex=None, px=256, tint=(1, 1, 1), sat=1, val=1, rough=.85, spec=.3, metal=0, emit=0, image=None, alpha=False, emit_only=False, coat=0):
    if name in _mat: return _mat[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; L = n.links.new; b = n.nodes['Principled BSDF'] if 'Principled BSDF' in n.nodes else n.nodes.new('ShaderNodeBsdfPrincipled')
    out = next((x for x in n.nodes if x.type == 'OUTPUT_MATERIAL'), None) or n.nodes.new('ShaderNodeOutputMaterial')
    if not out.inputs[0].links: L(b.outputs[0], out.inputs[0])
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    col = None
    if tex or image:
        t = n.nodes.new('ShaderNodeTexImage'); t.image = image or img_tex(tex, px); t.interpolation = 'Closest'
        h = n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; L(t.outputs[0], h.inputs['Color'])
        x = n.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
        L(h.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*tint, 1); col = x.outputs[2]
        if alpha: L(t.outputs[1], b.inputs['Alpha'])
    if col: L(col, b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*tint, 1)
    if emit:
        if col: L(col, b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value = (*tint, 1)
        b.inputs['Emission Strength'].default_value = emit
        if emit_only: b.inputs['Base Color'].default_value = (0, 0, 0, 1); [n.links.remove(l) for l in list(b.inputs['Base Color'].links)]
    m['tg'] = 'v' if tex in VGRAIN else 'u'; _mat[name] = m; return m

def mesh(name, vs, fs, m, loc=(0, 0, 0), rot=(0, 0, 0), size=2.0, grain=None, uv=None, smooth=False, lg=None, seed=True):
    """grain: local axis ('x','y','z') that the texture grain follows; size: metres per texture."""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], [tuple(f) for f in fs]); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); ROOT.objects.link(o); o.location = loc; o.rotation_euler = rot
    ms = m if isinstance(m, (list, tuple)) else [m]
    for q in ms: me.materials.append(q)
    l = me.uv_layers.new(name='uv'); ox, oy = (rnd.random(), rnd.random()) if seed else (0, 0)
    g = 'xyz'.find(grain) if grain else -1; tg = ms[0].get('tg', 'u')
    for p in me.polygons:
        p.use_smooth = smooth; ax = max(range(3), key=lambda i: abs(p.normal[i])); o2 = [i for i in range(3) if i != ax]
        if g in o2 and ((o2[0] == g) != (tg == 'u')): o2.reverse()
        for li, vi in zip(p.loop_indices, p.vertices):
            if uv: l.data[li].uv = uv(me.vertices[vi].co, p.normal)
            else: c = me.vertices[vi].co; l.data[li].uv = (c[o2[0]] / size + ox, c[o2[1]] / size + oy)
    if lg: o.lightgroup = lg
    return o

def box(name, c, s, m, rot=(0, 0, 0), bev=0, **k):
    x, y, z = [q / 2 for q in s]; b = min(bev, x * .9, y * .9, z * .9)
    if not b:
        vs = [(i * x, j * y, l * z) for i in (-1, 1) for j in (-1, 1) for l in (-1, 1)]
        fs = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        return mesh(name, vs, fs, m, c, rot, **k)
    import bmesh
    me = bpy.data.meshes.new('t'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = (v.co.x * s[0], v.co.y * s[1], v.co.z * s[2])
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=k.pop('seg', 1), affect='EDGES', profile=.5)
    vs = [tuple(v.co) for v in bm.verts]; bm.verts.index_update(); fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return mesh(name, vs, fs, m, c, rot, **k)

def lathe(name, prof, n, m, c=(0, 0, 0), rot=(0, 0, 0), caps=True, wrap=None, **k):
    """prof: [(r, z), ...] from bottom to top."""
    vs = []; fs = []
    for r, z in prof: vs += [(r * math.cos(2 * math.pi * i / n + math.pi / n), r * math.sin(2 * math.pi * i / n + math.pi / n), z) for i in range(n)]
    for j in range(len(prof) - 1):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; fs.append((a, b, b + n, a + n))
    if caps: fs += [tuple(range(n))[::-1], tuple(range((len(prof) - 1) * n, len(prof) * n))]
    return mesh(name, vs, fs, m, c, rot, **k)

def cyl(name, c, r, h, m, n=10, r2=None, **k): return lathe(name, [(r, -h / 2), (r if r2 is None else r2, h / 2)], n, m, c, **k)

def prism(name, pts, d, m, c=(0, 0, 0), rot=(0, 0, 0), **k):
    """2D outline (x, z), extruded along y by d, front at y = 0."""
    n = len(pts); vs = [(x, 0, z) for x, z in pts] + [(x, d, z) for x, z in pts]
    a = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    f = list(range(n)); fs = [f if a > 0 else f[::-1], [i + n for i in (f[::-1] if a > 0 else f)]]
    for i in range(n): j = (i + 1) % n; q = (i, i + n, j + n, j); fs.append(q if a > 0 else q[::-1])
    return mesh(name, vs, fs, m, c, rot, **k)

def quad(name, c, w, h, m, rot=(0, 0, 0), lg=None):
    """Upright picture, facing -y before rot. Returns the object; corners in order tl, tr, br, bl."""
    return mesh(name, [(-w / 2, 0, h / 2), (w / 2, 0, h / 2), (w / 2, 0, -h / 2), (-w / 2, 0, -h / 2)], [(3, 2, 1, 0)], m, c, rot, uv=lambda p, n: (p.x / w + .5, p.z / h + .5), lg=lg)

def tube(name, pts, r, m, n=5, lg=None, caps=True, **k):
    pts = [V(p) for p in pts]; vs = []; fs = []; rs = r if isinstance(r, (list, tuple)) else [r] * len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); u = d.cross(V((0, 0, 1)) if abs(d.z) < .9 else V((1, 0, 0))).normalized(); w = d.cross(u)
        vs += [p + rs[i] * (math.cos(2 * math.pi * j / n) * u + math.sin(2 * math.pi * j / n) * w) for j in range(n)]
    for i in range(len(pts) - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; fs.append((a, b, b + n, a + n))
    if caps: fs += [tuple(range(n))[::-1], tuple(range(len(vs) - n, len(vs)))]
    return mesh(name, vs, fs, m, lg=lg, **k)

def light(name, kind, loc, power, col, lg, size=.1, target=None, **k):
    d = bpy.data.lights.new(name, kind); d.energy = power; d.color = col; o = bpy.data.objects.new(name, d); ROOT.objects.link(o); o.location = loc; o.lightgroup = lg
    if kind in ('POINT', 'SPOT'): d.shadow_soft_size = size
    if kind == 'AREA': d.size = size
    if kind == 'SUN': d.angle = size
    if target: o.rotation_euler = (V(target) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
    for a, b in k.items(): setattr(d, a, b)
    return o

def group(objs, loc=(0, 0, 0), rotz=0, rot=None, scale=1):
    """Move finished parts together (parts are built around the origin)."""
    M = Matrix.LocRotScale(V(loc), Euler(rot or (0, 0, rotz)), V((scale,) * 3))
    for o in objs: o.matrix_world = M @ Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
    return objs

class rec:
    """with rec() as parts: everything built inside is collected."""
    def __enter__(s): s.a = set(bpy.data.objects); s.o = []; return s.o
    def __exit__(s, *e): s.o.extend(o for o in bpy.data.objects if o not in s.a)

# ---------- rendering, the same for every scene
def cycles(w, h, spp, bounces=6):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = spp; C.use_adaptive_sampling = False; C.max_bounces = bounces; C.transparent_max_bounces = 12; C.sample_clamp_indirect = 4; C.caustics_reflective = C.caustics_refractive = False; C.use_denoising = False; C.use_light_tree = True; C.blur_glossy = 1
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.resolution_percentage = 100; S.view_settings.view_transform = 'Standard'; S.render.use_persistent_data = True; C.pixel_filter_type = 'BLACKMAN_HARRIS'; C.filter_width = 1.3
def readexr(path, ch=3):       # keep the full brightness range: some tools cut EXR values at 1
    im = bpy.data.images.load(path); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[::-1, :, :ch].copy(); bpy.data.images.remove(im); os.remove(path); return a
def light_passes(out, groups, extra):
    """One denoised picture per light group -> {name: array}. extra: {'z': 'Depth', 'a': 'Alpha'}"""
    S = bpy.context.scene; VL = S.view_layers[0]; VL.use_pass_z = True; VL.cycles.denoising_store_passes = True; S.use_nodes = True; N = S.node_tree; N.nodes.clear(); rl = N.nodes.new('CompositorNodeRLayers'); fs = []
    def outfile(name, sock, depth='16'):
        f = N.nodes.new('CompositorNodeOutputFile'); f.base_path = out; f.format.file_format = 'OPEN_EXR'; f.format.color_mode = 'RGB'; f.format.color_depth = depth; f.format.exr_codec = 'ZIP'; f.file_slots[0].path = name + '_'; N.links.new(sock, f.inputs[0]); fs.append(f)
    bpy.context.view_layer.update()
    for g in groups: d = N.nodes.new('CompositorNodeDenoise'); d.use_hdr = True; N.links.new(rl.outputs['Combined_' + g], d.inputs['Image']); N.links.new(rl.outputs['Denoising Normal'], d.inputs['Normal']); N.links.new(rl.outputs['Denoising Albedo'], d.inputs['Albedo']); outfile(g, d.outputs[0])
    for n, s in extra.items(): outfile(n, rl.outputs[s], '32')
    S.frame_set(1); bpy.context.view_layer.update(); bpy.ops.render.render()
    for f in fs: N.nodes.remove(f)
    return {n: readexr(f'{out}/{n}_0001.exr')[..., :1 if n in extra else 3] for n in [*groups, *extra]}
def finish(out, scene, groups, cam, P, w, masks, hide=(), before_masks=None, **meta):
    """Write room.json, one plate per light group, the depth and the masks (target white, everything in front of it cut out)."""
    import json
    from bpy_extras.object_utils import world_to_camera_view
    S = bpy.context.scene; h = w * 9 // 16; bpy.context.view_layer.update(); px = lambda p: (lambda q: [q.x * w, (1 - q.y) * w * 9 / 16, q.z])(world_to_camera_view(S, cam, V(p)))
    json.dump({'scene': scene, 'groups': groups, 'w': w, 'h': h, 'px': {k: [[px(q) for q in p] if isinstance(p[0], (list, tuple)) else px(p) for p in v] for k, v in P.items()}, 'world': P, 'cam': [list(r) for r in cam.matrix_world.inverted()], 'eye': list(cam.location), 'lens': cam.data.lens, **meta}, open(f'{out}/room.json', 'w'))
    for n, a in light_passes(out, groups, {'z': 'Depth'}).items(): np.savez_compressed(f'{out}/{n}.npz', a=a[..., 0] if n == 'z' else a.astype(np.float16))
    if before_masks: before_masks()
    S.use_nodes = False; C = S.cycles; VL = S.view_layers[0]; C.samples = 24; VL.cycles.denoising_store_passes = False; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; C.max_bounces = 1; VL.use_pass_z = False; allm = [o for o in bpy.data.objects if o.type == 'MESH']
    for name, t in masks.items():
        for o in allm: o.is_holdout = o not in t; o.hide_render = o.name.startswith(tuple(hide)) and o not in t if hide else False
        vis = [(o, o.visible_camera) for o in t]; [setattr(o, 'visible_camera', True) for o in t]; S.render.filepath = f'{out}/m_{name}.png'; bpy.ops.render.render(write_still=True); [setattr(o, 'visible_camera', v) for o, v in vis]
