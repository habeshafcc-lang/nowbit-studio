"""NowBit 003 night thumbnail plate: one shocked islander in a mountain of gold, robots in the dark.
python blender/island_thumb_night.py <scene.glb> <out.png> [scale%] [samples]   (python with the `bpy` wheel, which includes the denoiser)"""
import bpy, sys, math, random
from mathutils import Matrix, Vector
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

# coin mountain: linked copies of the exported coin (parked at height -20) on a gold mound
coin = next(o for o in S.objects if o.type == "MESH" and (o.matrix_world @ Vector(o.bound_box[0])).z < -15)
gold = mat("gold", "#ffc12e", .24, .8, .3, "#ff9d00", .12); cr = max(coin.dimensions) / 2
me = coin.data.copy(); me.transform(coin.matrix_world.to_3x3().to_4x4()); me.materials.clear(); me.materials.append(gold); bpy.data.objects.remove(coin)
ax = min(range(3), key=lambda i: max(v.co[i] for v in me.vertices) - min(v.co[i] for v in me.vertices))
if ax != 2: me.transform(Matrix.Rotation(math.pi / 2, 4, "X" if ax == 1 else "Y"))
for o in list(S.objects):   # flat foam and shallow rings
    if o.type == "MESH" and o.dimensions.z < .02 and o.dimensions.x > 3: bpy.data.objects.remove(o)
R, H = 2.12, 1.5; prof = lambda r: .25 + H * max(0, 1 - (r / R) ** 1.7)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, -.5, .1), segments=64, ring_count=32); m0 = C.object; m0.scale = (R * .93, R * .93, H * .74); m0.data.materials.append(gold)
for i in range(520):
    r = R * math.sqrt((i + .5) / 520) * 1.06; t = i * 2.39996 + random.random() * .5; x, y = r * math.cos(t), r * math.sin(t) - .5; k = random.uniform(.46, .60)
    o = bpy.data.objects.new("c", me); S.collection.objects.link(o); o.location = (x, y, prof(r) + random.uniform(.0, .12)); slope = 1.2 * min(1, r / R) ** .7
    n = Vector((math.cos(t) * slope, math.sin(t) * slope, 1)) + Vector((random.uniform(-.3, .3), random.uniform(-.3, .3), 0)); o.rotation_euler = n.to_track_quat("Z", "Y").to_euler(); o.scale = (k,) * 3
for i in range(20):   # coins in the air
    o = bpy.data.objects.new("f", me); S.collection.objects.link(o); s_ = random.choice([-1, 1]); o.location = (s_ * random.uniform(1.5, 2.7), random.uniform(-1.5, 1.5), random.uniform(4.2, 6.6)); o.rotation_euler = [random.uniform(0, 6.28) for _ in "xyz"]; o.scale = (random.uniform(.2, .34),) * 3

# night sea
bpy.ops.mesh.primitive_grid_add(x_subdivisions=400, y_subdivisions=400, size=70, location=(0, 18, 0)); sea = C.object
for v in sea.data.vertices:
    x, y = v.co.x, v.co.y + 18; v.co.z = .05 * math.sin(x * 1.3 + y * .4) + .045 * math.sin(y * 2.1 - x * .7) + .02 * math.sin(x * 4.1 + y * 3.3)
bpy.ops.object.shade_smooth(); sea.data.materials.append(mat("sea", "#06256e", .12, 0, 0, "#0a3dff", .05))

# deep navy sky with an electric-blue glow at the horizon
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; n = W.node_tree; bg = n.nodes["Background"]; g = n.nodes.new("ShaderNodeTexCoord"); sx = n.nodes.new("ShaderNodeSeparateXYZ"); r2 = n.nodes.new("ShaderNodeValToRGB")
n.links.new(g.outputs["Generated"], sx.inputs[0]); n.links.new(sx.outputs["Z"], r2.inputs[0]); n.links.new(r2.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .9
for i, (p, c) in enumerate([(0., "#1c62ff"), (.13, "#0b2f9e"), (.32, "#050f38")]):
    e = r2.color_ramp.elements[i] if i < 2 else r2.color_ramp.elements.new(p); e.position = p; e.color = lin(c)

face = (-.4, -.8, 2.5)
area((-2.6, -8.5, 6.0), face, 1.6, 620, "#fff0d6")                        # key on the face
area((0, -4.6, .55), (0, -.7, 2.6), 2.2, 90, "#ffcf7a", .5)              # gold bouncing up from the coins
area((-5.2, 1.6, 4.4), face, 1.4, 900, "#1f7bff"); area((5.2, 1.6, 4.4), face, 1.4, 1100, "#1f7bff")   # electric-blue rims
area((0, 7.5, 9), (0, 3.4, 4.5), 4, 900, "#2f8bff"); area((0, -5, 8.6), (0, 3.2, 5.2), 2.5, 420, "#8fc0ff")

bpy.ops.object.camera_add(location=(0, -15.2, 2.7)); cam = C.object; S.camera = cam; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24; cam.data.lens = 38
cam.rotation_euler = (Vector((0, 0, 3.25)) - cam.location).to_track_quat("-Z", "Y").to_euler()
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 6; S.cycles.sample_clamp_indirect = 6
S.render.resolution_x = 2160; S.render.resolution_y = 3840; S.render.resolution_percentage = PCT; S.view_settings.view_transform = "Standard"; S.view_settings.exposure = 0
S.render.filepath = OUT; S.render.image_settings.file_format = "PNG"; bpy.ops.render.render(write_still=True)
