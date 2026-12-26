"""NowBit 003 thumbnail plate, path-traced in Cycles.
python blender/island_thumb.py <scene.glb> <out.png> [scale%] [samples]   (python with the `bpy` wheel, which includes the denoiser)"""
import bpy, sys, math, random
from mathutils import Vector
GLB, OUT = sys.argv[1:3]; PCT = int(sys.argv[3]) if len(sys.argv) > 3 else 40; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 48
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)

def mat(name, col, rough=.4, metal=0., coat=0., emit=None, es=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Base Color"].default_value = lin(col); b["Roughness"].default_value = rough; b["Metallic"].default_value = metal; b["Coat Weight"].default_value = coat
    if emit: b["Emission Color"].default_value = lin(emit); b["Emission Strength"].default_value = es
    return m
def add(m, smooth=True):
    o = C.object; o.data.materials.append(m)
    if smooth: bpy.ops.object.shade_smooth()
    return o
def bevel(o, w, seg=4): b = o.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"; return o
def cyl(m, r, d, loc, rot=(0, 0, 0), v=128, bv=.03):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v); o = add(m, False); bevel(o, bv); bpy.ops.object.shade_auto_smooth(); return o
def area(loc, tgt, size, power, col, sy=None):
    bpy.ops.object.light_add(type="AREA", location=loc); o = C.object; o.data.energy = power; o.data.color = lin(col)[:3]; o.data.size = size
    if sy: o.data.shape = "RECTANGLE"; o.data.size_y = sy
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


bpy.ops.import_scene.gltf(filepath=GLB)
for m in bpy.data.materials:
    b = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
    if not b: continue
    c = b.inputs["Base Color"].default_value; lum = max(c[:3]); e = b.inputs["Emission Strength"]
    if e.default_value and lum > .3 and c[0] > .8 and c[2] < .1 and b.inputs["Metallic"].default_value > .2: b.inputs["Roughness"].default_value = .22; b.inputs["Base Color"].default_value = lin("#ffb414"); b.inputs["Metallic"].default_value = .5; e.default_value *= .3   # gold
    if c[0] > .9 and .55 < c[1] < .75 and c[2] < .3 and b.inputs["Roughness"].default_value > .9: e.default_value = 0   # sand
for o in list(S.objects):   # foam rings and contact shadows are screen tricks: Cycles makes its own
    if o.type == "MESH" and any(m and m.blend_method == "BLEND" for m in o.data.materials) and o.dimensions.z < .02: bpy.data.objects.remove(o)

# sea: real displaced water with a turquoise shallow ring
bpy.ops.mesh.primitive_grid_add(x_subdivisions=500, y_subdivisions=500, size=70, location=(0, 18, .02)); sea = C.object
for v in sea.data.vertices:
    x, y = v.co.x, v.co.y + 18; v.co.z = .05 * math.sin(x * 1.3 + y * .4) + .045 * math.sin(y * 2.1 - x * .7) + .02 * math.sin(x * 4.1 + y * 3.3)
bpy.ops.object.shade_smooth()
w = mat("sea", "#0a5cf0", .07); nt = w.node_tree; pb = nt.nodes["Principled BSDF"]; tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeVectorMath"); sp.operation = "DISTANCE"; sp.inputs[1].default_value = (0, -18, 0)
rp = nt.nodes.new("ShaderNodeValToRGB"); dv = nt.nodes.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[1].default_value = 8; nt.links.new(tc.outputs["Object"], sp.inputs[0]); nt.links.new(sp.outputs["Value"], dv.inputs[0]); nt.links.new(dv.outputs[0], rp.inputs[0])
for i, (p, c) in enumerate([(.30, "#c9fbff"), (.36, "#27d3f5"), (.52, "#0a78ff"), (1., "#0546d8")]):
    e = rp.color_ramp.elements[i] if i < 2 else rp.color_ramp.elements.new(p); e.position = p; e.color = lin(c)
nt.links.new(rp.outputs[0], pb.inputs["Base Color"]); nt.links.new(rp.outputs[0], pb.inputs["Emission Color"]); pb.inputs["Emission Strength"].default_value = .16; sea.data.materials.append(w)

# sky: gradient world for the camera, soft light for the scene
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; n = W.node_tree; bg = n.nodes["Background"]; g = n.nodes.new("ShaderNodeTexCoord"); sx = n.nodes.new("ShaderNodeSeparateXYZ"); r2 = n.nodes.new("ShaderNodeValToRGB")
n.links.new(g.outputs["Generated"], sx.inputs[0]); n.links.new(sx.outputs["Z"], r2.inputs[0]); n.links.new(r2.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8
for i, (p, c) in enumerate([(0., "#a9e4ff"), (.12, "#4fa8ff"), (.5, "#0f3fc4")]):
    e = r2.color_ramp.elements[i] if i < 2 else r2.color_ramp.elements.new(p); e.position = p; e.color = lin(c)
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(48), 0, math.radians(-38))); s = C.object.data; s.energy = 3.6; s.angle = .06; s.color = lin("#fff0cc")[:3]
area((5, 4, 6), (0, 0, 2.5), 3, 260, "#5fb4ff"); area((-1, -9, 3), (0, 0, 2.5), 5, 170, "#fff2dc")

bpy.ops.object.camera_add(location=(.25, -15.2, 3.5)); cam = C.object; S.camera = cam; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24; cam.data.lens = 38
cam.rotation_euler = (Vector((.1, 0, 3.05)) - cam.location).to_track_quat("-Z", "Y").to_euler()
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 6; S.cycles.sample_clamp_indirect = 6
S.render.resolution_x = 2160; S.render.resolution_y = 3840; S.render.resolution_percentage = PCT; S.view_settings.view_transform = "Standard"; S.view_settings.exposure = 0
S.render.filepath = OUT; S.render.image_settings.file_format = "PNG"; bpy.ops.render.render(write_still=True)
