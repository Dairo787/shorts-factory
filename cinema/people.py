"""Build people from people.json (name -> spec) as packed .blend files, with a face and a body still:
blender -b -P people.py -- people.json name OUT"""
import bpy, sys, os, json, math, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zhuman
from mathutils import Vector
J, name, OUT = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(OUT, exist_ok=True)
P = json.load(open(J))[name]
zhuman.HAIRSTYLES['side_part'] = (None, ['short_hedgehog', 'basic_short_hair', 'short_cap'], None); zhuman.HAIRSTYLES['crown'] = (None, ['short_hedgehog', 'short_crown'], None)
base = {'race': {'caucasian': .9, 'african': .05, 'asian': .05}, 'gender': 1.0, 'age': .5, 'muscle': .72, 'weight': .42, 'height': .6, 'proportions': .85, 'seed': 1,
        'hair': 'none', 'hair_colour': 'dark_brown', 'eye_colour': 'brown', 'beard': None, 'eyebrows': 'eyebrow010', 'eyelashes': 'eyelashes01', 'face_detail': .14, 'clothes': []}
spec = {**base, **P}
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils; addon_utils.enable('bl_ext.blender_org.mpfb')
if spec.get('mesh_hair'): zhuman.HAIRSTYLES['_mesh'] = (None, spec.get('strands', []), spec['mesh_hair']); spec['hair'] = '_mesh'
ch = zhuman.make_character(spec, name); body, rig = ch['basemesh'], ch['rig']; rig.name = name + '_rig'
bpy.context.view_layer.update(); sc = bpy.context.scene
for o in sc.objects:
    for pat, col in spec.get('paint', {}).items():   # plain fabric colour (linear r, g, b): drops prints and logos, keeps folds and weave
        if o.type == 'MESH' and __import__('re').search(pat, o.name):
            for sl in o.material_slots:
                for n in sl.material.node_tree.nodes:
                    if n.type == 'BSDF_PRINCIPLED':
                        i = n.inputs['Base Color']
                        for l in list(i.links): sl.material.node_tree.links.remove(l)
                        i.default_value = (*col, 1); n.inputs['Roughness'].default_value = spec.get('cloth_rough', .8); n.inputs['Sheen Weight'].default_value = .3
    if o.type in ('MESH', 'CURVES'): print('PART', name, o.name, len(o.data.vertices) if o.type == 'MESH' else len(o.data.curves), [m.type + ':' + m.name for m in o.modifiers], [round(x, 3) for x in o.matrix_world.to_scale()])
print('BONES', [(b.name, b.parent.name if b.parent else None) for b in rig.data.bones if 'finger' not in b.name and 'toe' not in b.name and 'meta' not in b.name][:70])
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{name}.blend', compress=True)
A = os.environ['A']; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; e = nt.nodes.new('ShaderNodeTexEnvironment')
e.image = bpy.data.images.load(f'{A}/hdri/kloofendal_48d_partly_cloudy_puresky.hdr'); m = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); m.inputs[2].default_value[2] = math.radians(spec.get('sun', 150))
nt.links.new(tc.outputs[0], m.inputs[0]); nt.links.new(m.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0])
bpy.ops.mesh.primitive_plane_add(size=60); fl = bpy.context.object; fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.12, .13, .12, 1); fl.data.materials.append(fm)
L = bpy.data.lights.new('sun', 'SUN'); L.energy = 4.5; L.angle = .01; L.color = (1, .93, .82); so = bpy.data.objects.new('sun', L); sc.collection.objects.link(so); so.rotation_euler = Vector((.55, -.75, .75)).to_track_quat('Z', 'Y').to_euler()
top = max(p.z for p in zhuman.eval_bounds(body)); eye = top - .115
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'JPEG'
for tag, loc, tgt, lens, res in (('face', (.45, -1.5, eye + .03), (0, 0, eye - .06), 85, (720, 900)), ('body', (1.4, -4.4, 1.1), (0, 0, top * .5), 50, (600, 1000)), ('back', (-1.6, 4.2, 1.2), (0, 0, top * .5), 50, (400, 660))):
    c = bpy.data.objects.new(tag, bpy.data.cameras.new(tag)); sc.collection.objects.link(c); c.location = loc; c.data.lens = lens; c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = f'{OUT}/{name}_{tag}.jpg'; bpy.ops.render.render(write_still=True)
