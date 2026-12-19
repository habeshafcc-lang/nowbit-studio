# NowBit: procedural solitaire engagement ring (gold band + brilliant diamond), Cycles CPU.
# Usage: blender -b -P ring.py -- <out_prefix> <samples> <frames> <res_pct>
import bpy, bmesh, math, sys
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:]
out, samples, frames, pct = argv[0], int(argv[1]), int(argv[2]), int(argv[3])
hdri = "/home/user/nowbit-studio/public/hdri/studio_small_09_2k.hdr"
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = samples
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 20; sc.cycles.transmission_bounces = 20; sc.cycles.glossy_bounces = 12
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1350, pct
sc.view_settings.view_transform = "Filmic"
sc.frame_start, sc.frame_end = 1, frames

def brilliant(name, scale):
    pts = []
    def ring(n, r, h, off=0.0):
        for k in range(n):
            a = 2*math.pi*k/n + off; pts.append((r*math.cos(a), r*math.sin(a), h))
    ring(8,0.56,0.32); ring(8,0.82,0.19,math.pi/8); ring(16,0.95,0.07,math.pi/16)
    ring(32,1.0,0.015); ring(32,1.0,-0.015); ring(16,0.93,-0.10,math.pi/16); ring(8,0.50,-0.48)
    pts.append((0,0,-0.86))
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.scale = (scale,)*3; return o

root = bpy.data.objects.new("RingRoot", None); sc.collection.objects.link(root)
# gold band: torus in XZ plane
bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.085, major_segments=128, minor_segments=32, location=(0,0,0), rotation=(math.radians(90),0,0))
band = bpy.context.active_object; band.scale = (1,1,1.25)
bpy.ops.object.shade_smooth(); band.parent = root
gold = bpy.data.materials.new("Gold"); gold.use_nodes = True
b = gold.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (1.0, 0.72, 0.36, 1); b.inputs["Metallic"].default_value = 1.0; b.inputs["Roughness"].default_value = 0.12
band.data.materials.append(gold)
# setting: four prongs
for k in range(4):
    a = math.pi/4 + k*math.pi/2
    bpy.ops.mesh.primitive_cylinder_add(radius=0.028, depth=0.36, location=(0.22*math.cos(a), 0.22*math.sin(a), 1.14))
    pr = bpy.context.active_object; pr.data.materials.append(gold); pr.parent = root
    pr.rotation_euler = (-0.25*math.sin(a), 0.25*math.cos(a), 0)
bpy.ops.mesh.primitive_cone_add(radius1=0.12, radius2=0.2, depth=0.18, location=(0,0,1.02))
basket = bpy.context.active_object; basket.data.materials.append(gold); basket.parent = root
d = brilliant("Stone", 0.30); sc.collection.objects.link(d); d.location = (0,0,1.32); d.parent = root
glass = bpy.data.materials.new("Diamond"); glass.use_nodes = True
nt = glass.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); g = nt.nodes.new("ShaderNodeBsdfGlass")
g.inputs["IOR"].default_value = 2.42; g.inputs["Roughness"].default_value = 0.0; nt.links.new(g.outputs[0], o.inputs[0])
d.data.materials.append(glass)

root.rotation_euler = (math.radians(8), 0, math.radians(-30)); root.keyframe_insert("rotation_euler", frame=1)
root.rotation_euler = (math.radians(8), 0, math.radians(40)); root.keyframe_insert("rotation_euler", frame=frames)
for fc in root.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; wn = w.node_tree; wn.nodes.clear()
env = wn.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(hdri)
bg = wn.nodes.new("ShaderNodeBackground"); bg.inputs[1].default_value = 0.8
black = wn.nodes.new("ShaderNodeBackground"); black.inputs[0].default_value = (0.004,0.005,0.008,1)
lp = wn.nodes.new("ShaderNodeLightPath"); mix = wn.nodes.new("ShaderNodeMixShader"); wo = wn.nodes.new("ShaderNodeOutputWorld")
wn.links.new(env.outputs[0], bg.inputs[0]); wn.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
wn.links.new(bg.outputs[0], mix.inputs[1]); wn.links.new(black.outputs[0], mix.inputs[2]); wn.links.new(mix.outputs[0], wo.inputs[0])
def area(name, loc, energy, size, color=(1,1,1)):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = color
    ob = bpy.data.objects.new(name, l); ob.location = loc; sc.collection.objects.link(ob)
    ob.rotation_euler = (Vector((0,0,0.6)) - Vector(loc)).to_track_quat('-Z','Y').to_euler()
area("Key",(3,-3,4),500,1.5,(1,0.95,0.88)); area("Rim",(-3,2.5,2.5),350,1.0,(0.7,0.82,1.0)); area("Top",(0,-1,5),200,0.8)
cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 70
cam = bpy.data.objects.new("Cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -6.2, 1.5)
cam.rotation_euler = (Vector((0,0,0.55)) - cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
sc.render.filepath = out
bpy.ops.render.render(animation=True)
