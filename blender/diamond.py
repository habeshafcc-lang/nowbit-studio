# NowBit: procedural brilliant-cut diamond, Cycles CPU render.
# Usage: blender -b -P diamond.py -- <out_prefix> <ior> <res_pct> <samples> <frame_start> <frame_end>
import bpy, bmesh, math, sys
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:]
out, ior, pct, samples, fs, fe = argv[0], float(argv[1]), int(argv[2]), int(argv[3]), int(argv[4]), int(argv[5])
hdri = "/home/user/nowbit/studio/public/hdri/studio_small_09_2k.hdr"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 24; sc.cycles.glossy_bounces = 16
sc.cycles.caustics_refractive = True; sc.cycles.caustics_reflective = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1080, pct
sc.render.film_transparent = False
sc.view_settings.view_transform = "Filmic" if "Filmic" in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else "AgX"
sc.view_settings.look = "None"
sc.frame_start, sc.frame_end = fs, fe
sc.render.fps = 30

# --- geometry: convex hull of brilliant-cut rings
pts = []
def ring(n, r, h, off=0.0):
    for k in range(n):
        a = 2*math.pi*k/n + off
        pts.append((r*math.cos(a), r*math.sin(a), h))
ring(8, 0.56, 0.32)                  # table
ring(8, 0.82, 0.19, math.pi/8)       # star/kite points
ring(16, 0.95, 0.07, math.pi/16)     # upper girdle facets
ring(32, 1.0, 0.015); ring(32, 1.0, -0.015)  # girdle
ring(16, 0.93, -0.10, math.pi/16)    # lower girdle
ring(8, 0.50, -0.48)                 # pavilion mains
pts.append((0, 0, -0.86))            # culet
bm = bmesh.new()
for p in pts: bm.verts.new(p)
bmesh.ops.convex_hull(bm, input=bm.verts)
me = bpy.data.meshes.new("diamond"); bm.to_mesh(me); bm.free()
d = bpy.data.objects.new("Diamond", me); sc.collection.objects.link(d)
for p in me.polygons: p.use_smooth = False

mat = bpy.data.materials.new("DiamondMat"); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear()
outn = nt.nodes.new("ShaderNodeOutputMaterial")
glass = nt.nodes.new("ShaderNodeBsdfGlass"); glass.inputs["IOR"].default_value = ior
glass.inputs["Roughness"].default_value = 0.0
nt.links.new(glass.outputs[0], outn.inputs[0])
me.materials.append(mat)

# animation: slow turn + slight tilt
d.rotation_mode = "ZYX"
TILT = math.radians(float(argv[6]) if len(argv) > 6 else 28)
LOOP = int(argv[7]) if len(argv) > 7 else 48   # frames per 45-degree (8-fold symmetric) loop
d.rotation_euler = (TILT, 0, 0)
d.keyframe_insert("rotation_euler", frame=1)
d.rotation_euler = (TILT, 0, math.radians(45))
d.keyframe_insert("rotation_euler", frame=1+LOOP)
for fc in d.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = "LINEAR"

# world: studio HDRI for reflections, but camera sees black
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
wn = w.node_tree; wn.nodes.clear()
env = wn.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(hdri)
bg = wn.nodes.new("ShaderNodeBackground"); bg.inputs[1].default_value = 0.6
black = wn.nodes.new("ShaderNodeBackground"); black.inputs[0].default_value = (0.004,0.005,0.008,1)
lp = wn.nodes.new("ShaderNodeLightPath"); mix = wn.nodes.new("ShaderNodeMixShader")
wo = wn.nodes.new("ShaderNodeOutputWorld")
wn.links.new(env.outputs[0], bg.inputs[0])
wn.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
wn.links.new(bg.outputs[0], mix.inputs[1]); wn.links.new(black.outputs[0], mix.inputs[2])
wn.links.new(mix.outputs[0], wo.inputs[0])

def area(name, loc, energy, size, color=(1,1,1)):
    l = bpy.data.lights.new(name, "AREA"); l.energy = energy; l.size = size; l.color = color
    o = bpy.data.objects.new(name, l); o.location = loc; sc.collection.objects.link(o)
    o.rotation_euler = (Vector((0,0,0)) - Vector(loc)).to_track_quat('-Z','Y').to_euler()
area("Key", (2.5, -2.5, 4), 400, 1.2)
area("Rim", (-3, 2, 2), 250, 0.8, (0.75,0.85,1.0))
area("Top", (0, 0, 5), 150, 0.6)

cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 85
cam = bpy.data.objects.new("Cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -8.5, 2.2)
cam.rotation_euler = (Vector((0,0,0)) - cam.location).to_track_quat('-Z','Y').to_euler()

sc.render.image_settings.file_format = "PNG"
sc.render.filepath = out
bpy.ops.render.render(animation=True)
