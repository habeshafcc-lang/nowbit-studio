"""NowBit 002 thumbnail plate, path-traced in Cycles.
python blender/costco_thumb.py <dog.glb> <out.png> [scale%] [samples]   (python with the `bpy` wheel, which includes the denoiser)"""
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

steel = mat("steel", "#0c2458", .28, .6); edge = mat("edge", "#1f7bff", .3, .3, emit="#1f7bff", es=1.6); gold = mat("gold", "#ffb81c", .22, .5, emit="#ffa000", es=.2)
coinm = mat("coin", "#ffc93a", .26, .75, emit="#ff9d00", es=.12); floor = mat("floor", "#06143c", .2, .1); wall = mat("wall", "#040d2a", .55)
RX = (math.pi / 2, 0, 0); VZ = 2.72; VY = 2.3

# hero hot dog
bpy.ops.import_scene.gltf(filepath=GLB); top = [o for o in C.selected_objects if o.parent is None]
root = bpy.data.objects.new("dog", None); S.collection.objects.link(root)
for o in top: o.parent = root
root.scale = (1.62,) * 3; root.location = (0, 0, -.12); root.rotation_euler = (0, 0, math.radians(-7))
for m in bpy.data.materials:
    if m.name in ("steel", "edge", "gold", "coin", "floor", "wall") or not m.use_nodes: continue
    b = m.node_tree.nodes.get("Principled BSDF")
    if not b: continue
    c = b.inputs["Base Color"].default_value; b.inputs["Emission Strength"].default_value *= .25
    if c[0] > .4 and c[2] < .1 and c[1] < .25: b.inputs["Roughness"].default_value = .2; b.inputs["Coat Weight"].default_value = 1
    if .5 < c[0] and c[1] > .25 and b.inputs["Roughness"].default_value > .55: b.inputs["Subsurface Weight"].default_value = .15; h = b.inputs["Base Color"]; h.default_value = (min(1, h.default_value[0] * 1.08), h.default_value[1] * .93, h.default_value[2] * .7, 1); b.inputs["Subsurface Scale"].default_value = .08

# giant price: bright faces, deep amber sides
price = mat("price", "#ffc400", .24, .25); nt = price.node_tree; pb = nt.nodes["Principled BSDF"]
g = nt.nodes.new("ShaderNodeNewGeometry"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(g.outputs["Normal"], sx.inputs[0]); ab = nt.nodes.new("ShaderNodeMath"); ab.operation = "MULTIPLY"; ab.inputs[1].default_value = -1
nt.links.new(sx.outputs["Y"], ab.inputs[0]); nt.links.new(ab.outputs[0], rp.inputs[0]); rp.color_ramp.elements[0].position = .55; rp.color_ramp.elements[0].color = lin("#b04a00"); rp.color_ramp.elements[1].position = .97; rp.color_ramp.elements[1].color = lin("#ffbd08")
nt.links.new(rp.outputs[0], pb.inputs["Base Color"]); nt.links.new(rp.outputs[0], pb.inputs["Emission Color"]); pb.inputs["Emission Strength"].default_value = .26
bpy.ops.object.text_add(rotation=RX); t = C.object; t.data.body = "$1.50"; t.data.font = bpy.data.fonts.load(bpy.path.abspath("//") + "public/fonts/Poppins-Black.ttf" if bpy.data.filepath else __import__("os").path.abspath("public/fonts/Poppins-Black.ttf"))
t.data.align_x = "CENTER"; t.data.extrude = .16; t.data.bevel_depth = .035; t.data.bevel_resolution = 4; t.data.space_character = .98; t.data.size = 1; t.data.materials.append(price); C.view_layer.update()
k = 2.78 / t.dimensions.x; t.scale = (k, k, k); C.view_layer.update(); lo = min((t.matrix_world @ Vector(v)).z for v in t.bound_box); cx = sum((t.matrix_world @ Vector(v)).x for v in t.bound_box) / 8
t.location = (-cx, -1.55, -lo + .0)

# vault: wall with round opening, ring, bolts, open door
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, VY + .5, 5)); w = add(wall, False); w.scale = (16, .8, 14)
bpy.ops.mesh.primitive_cylinder_add(radius=1.86, depth=4, location=(0, VY + .5, VZ), rotation=RX, vertices=160); cut = C.object; cut.hide_render = True
bo = w.modifiers.new("h", "BOOLEAN"); bo.object = cut; bo.operation = "DIFFERENCE"; bo.solver = "EXACT"
def ring(R, r, y, m, sy=1.):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(0, y, VZ), rotation=RX, major_segments=180, minor_segments=32); o = add(m); o.scale = (1, 1, sy); return o
ring(2.12, .27, VY + .02, steel, .8); ring(1.86, .055, VY - .16, gold); ring(2.42, .05, VY + .02, edge)
for i in range(20): a = (i + .5) / 20 * math.tau; cyl(gold, .075, .12, (math.cos(a) * 2.13, VY - .23, VZ + math.sin(a) * 2.13), RX, 32, .02)
# treasure room behind
back = mat("back", "#000000", .9, emit="#ffffff", es=1.); nt = back.node_tree
tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.27, .27, .27); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"; rp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs["Color"], rp.inputs[0]); nt.links.new(rp.outputs[0], nt.nodes["Principled BSDF"].inputs["Emission Color"])
rp.color_ramp.elements[0].color = lin("#e06a00"); rp.color_ramp.elements[0].position = .1; rp.color_ramp.elements[1].color = lin("#fff3b0"); rp.color_ramp.elements[1].position = .8; e = rp.color_ramp.elements.new(.5); e.color = lin("#ffc21c")
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, VY + 5.5, VZ), rotation=RX); add(back, False)
bpy.ops.mesh.primitive_cylinder_add(radius=.29, depth=.07, vertices=48); c0 = add(coinm, False); bevel(c0, .014, 3); bpy.ops.object.shade_auto_smooth(); c0.location = (0, 30, 0)
def coin(loc, rot):
    o = bpy.data.objects.new("c", c0.data); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; m = o.modifiers.new("b", "BEVEL"); m.width = .014; m.segments = 2; m.limit_method = "ANGLE"
for i in range(1100):
    x = random.uniform(-2.3, 2.3); y = random.uniform(VY + .3, VY + 3); h = 1.05 + .95 * (abs(x) / 1.8) ** 1.3 + .42 * (y - VY - .3) / 2.7 + .12 * math.sin(x * 5)
    coin((x, y, h - random.random() * .22), (.35 + random.uniform(-.45, .45), random.uniform(-.45, .45), 0))
for x, y, n in ((-1.45, VY - .75, 9), (1.5, VY - .7, 6), (-1.75, VY - 1.35, 4), (1.78, VY - 1.4, 10)):
    for j in range(n): coin((x + random.uniform(-.02, .02), y + random.uniform(-.02, .02), .036 + j * .072), (0, 0, 0))
bpy.ops.mesh.primitive_plane_add(size=60); add(floor, False)

# light
area((0, VY + 2.8, VZ + 1.2), (0, 0, 2), 3, 420, "#ffd58a")
area((-3.4, -5.5, 6.2), (0, 0, 2.2), 2.2, 560, "#fff0d8"); area((1.8, -7, 1.2), (0, -1.5, .6), 2.6, 190, "#fff2d6")
area((3.6, .6, 3.6), (0, 0, 2.2), .8, 300, "#1f7bff", 4); area((-3.6, .7, 2.6), (0, 0, 2.2), .8, 230, "#1f7bff", 4)
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = lin("#0b2a80"); W.node_tree.nodes["Background"].inputs[1].default_value = .22
# haze
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .2, 4)); hz = C.object; hz.scale = (14, 5.2, 9); hm = bpy.data.materials.new("haze"); hm.use_nodes = True; n = hm.node_tree; n.nodes.clear()
vo = n.nodes.new("ShaderNodeVolumeScatter"); vo.inputs["Density"].default_value = .002; vo.inputs["Anisotropy"].default_value = .55; ou = n.nodes.new("ShaderNodeOutputMaterial"); n.links.new(vo.outputs[0], ou.inputs["Volume"]); hz.data.materials.append(hm)

bpy.ops.object.camera_add(location=(0, -11.2, 1.75)); cam = C.object; S.camera = cam; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24; cam.data.lens = 43
cam.rotation_euler = (Vector((0, 0, 2.42)) - cam.location).to_track_quat("-Z", "Y").to_euler()
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 6; S.cycles.sample_clamp_indirect = 6
S.render.resolution_x = 2160; S.render.resolution_y = 3840; S.render.resolution_percentage = PCT; S.view_settings.view_transform = "Standard"; S.view_settings.exposure = 0
S.render.filepath = OUT; S.render.image_settings.file_format = "PNG"; bpy.ops.render.render(write_still=True)
