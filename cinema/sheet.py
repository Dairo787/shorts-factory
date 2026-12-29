"""Render one thumbnail per 3D asset in daylight with its size and face count: blender -b -P sheet.py -- DIR OUT part n"""
import bpy, sys, os, math, glob
from mathutils import Vector
D, OUT, part, n = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(OUT, exist_ok=True)
files = sorted(glob.glob(f'{D}/obj/*.glb')) + sorted(glob.glob(f'{D}/ph/*/*.blend'))
for f in files[int(part)::int(n)]:
    name = os.path.basename(f).rsplit('.', 1)[0]
    try:
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
        if f.endswith('.glb'): bpy.ops.import_scene.gltf(filepath=f)
        else:
            with bpy.data.libraries.load(f) as (s, d): d.objects = s.objects
            for o in d.objects: sc.collection.objects.link(o)
        obs = [o for o in sc.objects if o.type == 'MESH']; bpy.context.view_layer.update()
        P = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
        lo = Vector(map(min, zip(*P))); hi = Vector(map(max, zip(*P))); c = (lo + hi) / 2; r = (hi - lo).length / 2
        print('ASSET', name, 'size', [round(x, 2) for x in hi - lo], 'faces', sum(len(o.data.polygons) for o in obs), 'objs', len(obs), 'names', [o.name for o in obs][:40], 'mats', [m.name for m in bpy.data.materials][:25])
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; e = nt.nodes.new('ShaderNodeTexEnvironment')
        e.image = bpy.data.images.load(sorted(glob.glob(f'{D}/hdri/*.hdr'))[0]); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0])
        cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
        d = Vector((0.75, -1, 0.42)).normalized(); cam.data.angle = 0.6; cam.location = c + d * r / math.sin(0.27); cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        cam.data.clip_end = 1e5; cam.data.clip_start = r / 100
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'
        sc.render.resolution_x, sc.render.resolution_y = 480, 360; sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = f'{OUT}/{name}.jpg'; bpy.ops.render.render(write_still=True)
    except Exception as e: print('ASSET', name, 'ERROR', e)
