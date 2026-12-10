"""Chibi Jackie + comedy club, built from code in Blender (run: blender -b -P jackie_chibi.py -- out.png [pose]).

Blender coords: Z up, character faces -Y, camera on -Y. Feet at z=0, head centre z=1.55 (head ~ half her height).
Organic parts are metaballs (they melt together like clay), then smooth-shaded for a soft toy look.
"""
import bpy, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//chibi.png"
POSE = argv[1] if len(argv) > 1 else "talk"
SAVE_BLEND = argv[2] if len(argv) > 2 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene


# ---------- helpers ----------
def hexrgb(h, a=1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def principled(name, color, rough=0.5, sss=0.0, metal=0.0, coat=0.0, sheen=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexrgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (0.9, 0.45, 0.3)
        b.inputs["Subsurface Scale"].default_value = 0.05
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    return m


def link(obj, mat=None, parent=None, smooth=True):
    scn.collection.objects.link(obj)
    if mat is not None:
        if obj.data and hasattr(obj.data, "materials"):
            obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def metaball(name, mat, res=0.03, parent=None):
    mb = bpy.data.metaballs.new(name)
    mb.resolution = res
    mb.render_resolution = res * 0.5
    mb.threshold = 0.6
    ob = bpy.data.objects.new(name, mb)
    link(ob, mat, parent)
    return mb


def ball(mb, co, r, neg=False, stiff=2.0):
    e = mb.elements.new()
    e.type = "BALL"
    e.co = co
    e.radius = r
    e.stiffness = stiff
    e.use_negative = neg
    return e


def ellip(mb, co, r, size, rot=None, neg=False, stiff=2.0):
    e = mb.elements.new()
    e.type = "ELLIPSOID"
    e.co = co
    e.radius = r
    e.size_x, e.size_y, e.size_z = size
    e.stiffness = stiff
    e.use_negative = neg
    if rot is not None:
        e.rotation = rot
    return e


def capsule(mb, a, b, r, stiff=2.0):
    a, b = Vector(a), Vector(b)
    d = b - a
    e = mb.elements.new()
    e.type = "CAPSULE"
    e.co = (a + b) / 2
    e.radius = r
    e.size_x = d.length / 2
    e.stiffness = stiff
    e.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized())
    return e


def sphere(name, loc, scale, mat, parent=None, segs=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=segs // 2, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o


def torus(name, loc, rot, R, r, mat, parent=None):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=R, minor_radius=r,
                                     major_segments=64, minor_segments=16)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o


def cyl(name, a, b, r, mat, parent=None, verts=24):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if parent:
        o.parent = parent
    return o



def rrect(name, center, w, h, n, bevel, mat, parent=None, y=None):
    """Superellipse frame (rounded rectangle) in the XZ plane, facing -Y."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = bevel
    cu.bevel_resolution = 6
    sp = cu.splines.new("POLY")
    N = 96
    sp.points.add(N - 1)
    cx, cy, cz = center
    for i in range(N):
        a = 2 * math.pi * i / N
        c, s_ = math.cos(a), math.sin(a)
        x = w / 2 * math.copysign(abs(c) ** (2 / n), c)
        z = h / 2 * math.copysign(abs(s_) ** (2 / n), s_)
        sp.points[i].co = (cx + x, cy, cz + z, 1)
    sp.use_cyclic_u = True
    o = bpy.data.objects.new(name, cu)
    link(o, mat, parent)
    return o

# ---------- materials ----------
M = {
    "skin": principled("Skin", "#efc1a2", 0.5, sss=0.3),
    "hair": principled("Hair", "#9a2a14", 0.6, sheen=0.2),
    "shirt": principled("Shirt", "#36a845", 0.85, sheen=0.4),
    "jeans": principled("Jeans", "#24304d", 0.8, sheen=0.2),
    "cuff": principled("Cuff", "#33446c", 0.8),
    "shoe": principled("Shoe", "#f283b0", 0.35, coat=0.3),
    "sole": principled("Sole", "#f7f4f0", 0.5),
    "white": principled("EyeWhite", "#fbfaf7", 0.15, coat=0.5),
    "iris": principled("Iris", "#3a2214", 0.1, coat=0.8),
    "pupil": principled("Pupil", "#0c0706", 0.1, coat=0.8),
    "spec": principled("Spec", "#ffffff", 0.0),
    "brow": principled("Brow", "#8e2f16", 0.6),
    "mouth": principled("Mouth", "#4a1416", 0.5),
    "blush": principled("Blush", "#ee8a86", 0.6, alpha=0.45),
    "nose": principled("Nose", "#efbb9c", 0.45, sss=0.25),
    "logo": principled("Logo", "#f7f7f2", 0.7),
    "chrome": principled("Chrome", "#d9dbe0", 0.15, metal=1.0),
    "mic": principled("Mic", "#1c1c1e", 0.35),
    "grille": principled("Grille", "#5c5d61", 0.25, metal=0.8),
    "stool": principled("Stool", "#b5174f", 0.55, sheen=0.6),
    "wood": principled("Wood", "#5b3a22", 0.5),
    "frame": principled("DoorFrame", "#e6cf9f", 0.6),
    "velvet": principled("Velvet", "#8e0d16", 0.7, sheen=0.25),
    "aud1": principled("Aud1", "#2a1c14", 0.6),
    "aud2": principled("Aud2", "#d7b56c", 0.5),
}
# tortoiseshell glasses: noise between dark and amber, glossy coat
g = bpy.data.materials.new("Tortoise")
g.use_nodes = True
nt = g.node_tree
bsdf = nt.nodes["Principled BSDF"]
noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 18; noise.inputs["Detail"].default_value = 4
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = hexrgb("#2a1208"); ramp.color_ramp.elements[0].position = 0.38
ramp.color_ramp.elements[1].color = hexrgb("#9a5a26"); ramp.color_ramp.elements[1].position = 0.62
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.12
bsdf.inputs["Coat Weight"].default_value = 1.0
M["glass"] = g

# ---------- character ----------
root = bpy.data.objects.new("Jackie", None)
scn.collection.objects.link(root)

POSES = {
    #        head tilt, head turn, body turn, lid, look,  mouth, smile, brow, right arm (viewer-left) elbow, hand ; left arm elbow, hand
    "talk": dict(tilt=0.06, turn=-0.12, body=0.18, lid=0.05, look=0.0, mouth=0.55, smile=0.6, brow=0.5,
                 rE=(-0.62, -0.12, 0.92), rH=(-0.72, -0.32, 1.18), lE=(0.44, 0.02, 0.74), lH=(0.47, -0.08, 0.5)),
    "idle": dict(tilt=0.0, turn=0.0, body=0.0, lid=0.08, look=0.0, mouth=0.0, smile=0.7, brow=0.0,
                 rE=(-0.58, -0.04, 0.76), rH=(-0.62, -0.14, 0.5), lE=(0.58, -0.04, 0.76), lH=(0.62, -0.14, 0.5)),
    "smug": dict(tilt=-0.1, turn=0.25, body=-0.15, lid=0.55, look=0.6, mouth=0.0, smile=-0.3, brow=-0.6,
                 rE=(-0.4, -0.3, 0.8), rH=(0.12, -0.42, 0.86), lE=(0.4, -0.3, 0.8), lH=(-0.12, -0.44, 0.9)),
    "shock": dict(tilt=0.0, turn=0.0, body=0.0, lid=0.0, look=0.0, mouth=1.0, smile=0.0, brow=1.0,
                  rE=(-0.66, -0.05, 1.18), rH=(-0.72, -0.2, 1.5), lE=(0.66, -0.05, 1.18), lH=(0.72, -0.2, 1.5)),
}
P = POSES[POSE]
root.location = (-0.45, 0, 0)
root.rotation_euler = (0, 0, P["body"] + 0.3)

# legs (jeans) + cuffs + shoes
jeans = metaball("Jeans", M["jeans"], parent=root)
for s in (-1, 1):
    capsule(jeans, (s * 0.16, 0, 0.18), (s * 0.16, 0, 0.45), 0.26)
ball(jeans, (0, 0, 0.5), 0.52)
for s in (-1, 1):
    torus(f"Cuff{s}", (s * 0.16, 0, 0.16), (0, 0, 0), 0.14, 0.045, M["cuff"], root)
shoe = metaball("Shoe", M["shoe"], parent=root)
sole = metaball("Sole", M["sole"], parent=root)
for s in (-1, 1):
    ellip(shoe, (s * 0.17, -0.06, 0.085), 0.34, (0.8, 1.25, 0.55))
    ellip(sole, (s * 0.17, -0.06, 0.03), 0.34, (0.85, 1.3, 0.18))

# torso: T-shirt (rounded, a little belly), sleeves
shirt = metaball("Shirt", M["shirt"], parent=root)
ellip(shirt, (0, 0, 0.8), 0.78, (1.0, 0.82, 1.0))
ellip(shirt, (0, -0.04, 0.62), 0.72, (1.08, 0.88, 0.6))
for s in (-1, 1):
    ball(shirt, (s * 0.3, 0, 0.98), 0.34)

# arms: sleeve + skin, two segments, hand
arm = metaball("Arm", M["skin"], res=0.02, parent=root)
sleeve = metaball("Sleeve", M["shirt"], res=0.02, parent=root)
for s, E, H in ((-1, P["rE"], P["rH"]), (1, P["lE"], P["lH"])):
    S = (s * 0.36, 0, 1.02)
    mid = tuple(S[i] + (E[i] - S[i]) * 0.45 for i in range(3))
    capsule(sleeve, S, mid, 0.22)
    capsule(arm, S, E, 0.15)
    capsule(arm, E, H, 0.14)
    ball(arm, H, 0.2)

# neck + head
neck = metaball("Neck", M["skin"], parent=root)
capsule(neck, (0, 0, 1.0), (0, 0, 1.15), 0.17)

head = bpy.data.objects.new("HeadPivot", None)
scn.collection.objects.link(head)
head.parent = root
head.location = (0, 0, 1.12)
head.rotation_euler = (0, P["tilt"], P["turn"])
H0 = Vector((0, 0, -1.12))  # children positioned in world-ish coords via offset


def hp(x, y, z):
    return (x + H0.x, y + H0.y, z + H0.z)


face = sphere("Head", hp(0, 0, 1.55), (0.62, 0.56, 0.58), M["skin"], head, segs=96)
for s in (-1, 1):
    sphere(f"Ear{s}", hp(s * 0.6, 0.02, 1.46), (0.07, 0.05, 0.1), M["skin"], head)

# hair: one clay-like mass, face carved out with a negative ball, heavy side-swept fringe
hair = metaball("Hair", M["hair"], res=0.022, parent=head)
ellip(hair, hp(0, 0.1, 1.68), 1.16, (1.05, 0.98, 0.95))           # big round crown
ellip(hair, hp(0, 0.24, 1.28), 1.0, (1.18, 0.82, 0.62))           # full back
for s in (-1, 1):
    ellip(hair, hp(s * 0.6, 0.0, 1.3), 0.64, (0.6, 0.85, 1.0))   # side volume to the jaw
    ellip(hair, hp(s * 0.55, -0.22, 1.2), 0.4, (0.6, 0.62, 0.8))
ellip(hair, hp(0, -0.78, 1.4), 1.2, (0.95, 0.72, 0.66), neg=True, stiff=3.0)  # face opening
ellip(hair, hp(0, 0.1, 0.92), 1.1, (1.6, 1.4, 0.35), neg=True, stiff=3.0)      # cut the bob level at the jaw
fr = ellip(hair, hp(0.12, -0.42, 1.95), 0.7, (1.35, 0.55, 0.42))   # side-swept fringe
fr.rotation = Vector((1, 0, 0)).rotation_difference(Vector((1, 0, -0.3)).normalized())
ellip(hair, hp(-0.36, -0.38, 1.88), 0.44, (0.7, 0.5, 0.55))

# eyes (with lids), brows, glasses
lid = P["lid"]
for s in (-1, 1):
    x = s * 0.2
    sphere(f"EyeW{s}", hp(x * 1.12, -0.52, 1.52), (0.105, 0.05, 0.125), M["white"], head)
    sphere(f"Iris{s}", hp(x + P["look"] * 0.035, -0.555, 1.51), (0.068, 0.03, 0.078), M["iris"], head)
    sphere(f"Pupil{s}", hp(x + P["look"] * 0.035, -0.575, 1.51), (0.036, 0.015, 0.042), M["pupil"], head)
    sphere(f"Spec{s}", hp(x + P["look"] * 0.035 + 0.025, -0.59, 1.545), (0.017, 0.008, 0.017), M["spec"], head)
    if lid > 0.02:
        sphere(f"Lid{s}", hp(x, -0.535, 1.52 + 0.13 - lid * 0.13), (0.115, 0.055, 0.13 * min(1, lid + 0.35)), M["skin"], head)
    b = cyl(f"Brow{s}", hp(x - 0.065, -0.58, 1.71 + P["brow"] * 0.035 + s * P["brow"] * -0.0),
            hp(x + 0.065, -0.58, 1.71 + P["brow"] * 0.035 - s * P["brow"] * 0.02), 0.017, M["brow"], head)
    rrect(f"Lens{s}", hp(s * 0.235, -0.63, 1.52), 0.42, 0.33, 3.2, 0.032, M["glass"], head)
    cyl(f"Temple{s}", hp(s * 0.44, -0.6, 1.58), hp(s * 0.62, 0.0, 1.54), 0.022, M["glass"], head)
cyl("Bridge", hp(-0.03, -0.645, 1.56), hp(0.03, -0.645, 1.56), 0.024, M["glass"], head)
sphere("Nose", hp(0, -0.6, 1.4), (0.05, 0.045, 0.045), M["nose"], head)
for s in (-1, 1):
    sphere(f"Blush{s}", hp(s * 0.34, -0.47, 1.37), (0.09, 0.03, 0.055), M["blush"], head)

# mouth: open shape for talking, curve for closed smile/frown
if P["mouth"] > 0.15:
    sphere("Mouth", hp(0, -0.515, 1.29), (0.085, 0.03, 0.02 + 0.05 * P["mouth"]), M["mouth"], head)
else:
    cu = bpy.data.curves.new("MouthC", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.013
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(2)
    sm = P["smile"]
    pts = [hp(-0.09, -0.555, 1.31 + sm * 0.02), hp(0, -0.575, 1.31 - sm * 0.025), hp(0.09, -0.555, 1.31 + sm * 0.02)]
    for bp, co in zip(sp.bezier_points, pts):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    mo = bpy.data.objects.new("Mouth", cu)
    link(mo, M["mouth"], head)

# shirt logo: text projected onto the shirt
bpy.ops.object.text_add(location=(0, -0.45, 0.86), rotation=(math.pi / 2, 0, 0))
t = bpy.context.active_object
t.name = "Logo"
t.data.body = "Dork\nForest"
try:
    t.data.font = bpy.data.fonts.load("C:/Windows/Fonts/georgiaz.ttf")
except Exception:
    pass
t.data.align_x = "CENTER"
t.data.align_y = "CENTER"
t.data.size = 0.13
t.data.space_line = 0.85
t.data.extrude = 0.004
t.data.materials.append(M["logo"])
t.parent = root
t.visible_shadow = False

# ---------- club set ----------
def plane(name, loc, rot, size, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = (size[0], size[1], 1)
    o.data.materials.append(mat)
    return o


wall = bpy.data.materials.new("Brick"); wall.use_nodes = True
n = wall.node_tree; b = n.nodes["Principled BSDF"]
br = n.nodes.new("ShaderNodeTexBrick")
br.inputs["Color1"].default_value = hexrgb("#a54a35"); br.inputs["Color2"].default_value = hexrgb("#8a3626")
br.inputs["Mortar"].default_value = hexrgb("#5a3328"); br.inputs["Scale"].default_value = 6.0
br.inputs["Mortar Size"].default_value = 0.025; br.offset = 0.5
tc = n.nodes.new("ShaderNodeTexCoord")
n.links.new(tc.outputs["UV"], br.inputs["Vector"])
n.links.new(br.outputs["Color"], b.inputs["Base Color"])
bump = n.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35
n.links.new(br.outputs["Fac"], bump.inputs["Height"]); n.links.new(bump.outputs["Normal"], b.inputs["Normal"])
b.inputs["Roughness"].default_value = 0.9
w = plane("Wall", (0, 2.0, 2.5), (math.pi / 2, 0, 0), (10, 5), wall)
w.data.uv_layers.active  # default UVs 0..1 -> brick scale over 10 m

carp = bpy.data.materials.new("Carpet"); carp.use_nodes = True
n = carp.node_tree; b = n.nodes["Principled BSDF"]
vo = n.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 60.0; vo.inputs["Randomness"].default_value = 0.0
cr = n.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
cr.color_ramp.elements[0].color = hexrgb("#e8707a"); cr.color_ramp.elements[0].position = 0.0
cr.color_ramp.elements[1].color = hexrgb("#a8151f"); cr.color_ramp.elements[1].position = 0.13
n.links.new(vo.outputs["Distance"], cr.inputs["Fac"])
n.links.new(cr.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.95
b.inputs["Sheen Weight"].default_value = 0.2
plane("Floor", (0, 0, 0), (0, 0, 0), (12, 10), carp)

# curtain doorway
bpy.ops.mesh.primitive_cube_add(location=(1.85, 1.95, 1.55)); fr_ = bpy.context.active_object
fr_.scale = (0.8, 0.04, 1.6); fr_.data.materials.append(M["frame"])
for i in range(11):
    cyl(f"Curtain{i}", (1.18 + i * 0.134, 1.88, 0.02), (1.18 + i * 0.134, 1.88, 3.06), 0.075, M["velvet"])

# stool
cyl("StoolSeat", (1.05, 0.9, 0.62), (1.05, 0.9, 0.72), 0.3, M["stool"])
for a in range(4):
    ang = a * math.pi / 2 + 0.4
    cyl(f"StoolLeg{a}", (1.05 + math.cos(ang) * 0.24, 0.9 + math.sin(ang) * 0.24, 0),
        (1.05 + math.cos(ang) * 0.17, 0.9 + math.sin(ang) * 0.17, 0.62), 0.025, M["wood"])

# mic stand: tripod, pole, boom, mic pointing at her mouth
MX, MY = 0.32, -0.62
for a in range(3):
    ang = a * 2.094 + 0.5
    cyl(f"Leg{a}", (MX, MY, 0.25), (MX + math.cos(ang) * 0.3, MY + math.sin(ang) * 0.3, 0.0), 0.012, M["chrome"])
cyl("Pole", (MX, MY, 0.0), (MX, MY, 1.22), 0.018, M["chrome"])
tip = Vector((-0.02, -0.86, 1.3))
cyl("Boom", (MX, MY, 1.22), (MX - 0.12, MY - 0.08, 1.27), 0.014, M["chrome"])
cyl("MicBody", (MX - 0.12, MY - 0.08, 1.27), tuple(tip), 0.032, M["mic"])
sphere("MicHead", tuple(tip + (tip - Vector((MX - 0.12, MY - 0.08, 1.27))).normalized() * 0.06), (0.065, 0.065, 0.065), M["grille"])


# merch: a Dork Forest tee hanging on the wall
mt = metaball("Merch", M["shirt"], res=0.02)
ellip(mt, (-1.25, 1.94, 2.45), 0.7, (1.0, 0.12, 1.1))
for s in (-1, 1):
    ellip(mt, (-1.25 + s * 0.36, 1.94, 2.7), 0.36, (1.1, 0.12, 0.6))
bpy.ops.object.text_add(location=(-1.25, 1.85, 2.45), rotation=(math.pi / 2, 0, 0))
mtx = bpy.context.active_object; mtx.data.body = "Dork" + chr(10) + "Forest"; mtx.data.size = 0.12
mtx.data.align_x = mtx.data.align_y = "CENTER"; mtx.data.extrude = 0.003
try:
    mtx.data.font = bpy.data.fonts.load("C:/Windows/Fonts/georgiaz.ttf")
except Exception:
    pass
mtx.data.materials.append(principled("MerchInk", "#ffd23a", 0.6))
cyl("Hanger", (-1.45, 1.9, 2.95), (-1.05, 1.9, 2.95), 0.012, M["wood"])

# audience heads (foreground, out of focus)
sphere("Aud1", (0.45, -3.7, 0.45), (0.3, 0.3, 0.36), M["aud1"])
sphere("Aud2", (1.15, -3.4, 0.5), (0.3, 0.3, 0.36), M["aud2"])

# ---------- light, camera, render ----------
world = bpy.data.worlds.new("W"); scn.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = hexrgb("#2a1612")
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6


def area(name, loc, target, power, size, color="#ffffff"):
    L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.size = size; L.color = hexrgb(color)[:3]
    o = bpy.data.objects.new(name, L); scn.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o


area("Key", (2.2, -3.5, 3.6), (0, 0, 1.2), 700, 2.5, "#fff0dc")
area("Fill", (-3.0, -2.5, 2.0), (0, 0, 1.2), 220, 3.0, "#dfe8ff")
area("Rim", (-1.2, 1.6, 3.2), (0, 0, 1.4), 420, 1.5, "#ffd2a0")
spot = bpy.data.lights.new("Spot", "SPOT"); spot.energy = 900; spot.spot_size = 0.9; spot.spot_blend = 0.7; spot.color = (1, 0.92, 0.8)
so = bpy.data.objects.new("Spot", spot); scn.collection.objects.link(so); so.location = (0, -1.5, 5.5)
so.rotation_euler = (Vector((0, 0, 0.6)) - Vector(so.location)).to_track_quat("-Z", "Y").to_euler()

cam_d = bpy.data.cameras.new("Cam"); cam_d.lens = 50
cam = bpy.data.objects.new("Cam", cam_d); scn.collection.objects.link(cam); scn.camera = cam
cam.location = (0.15, -5.6, 1.75)
target = Vector((-0.05, 0, 1.02))
cam_d.lens = 34
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
cam_d.dof.use_dof = True
cam_d.dof.focus_distance = (Vector((-0.4, -0.4, 1.3)) - cam.location).length
cam_d.dof.aperture_fstop = 2.8

scn.render.resolution_x, scn.render.resolution_y = 1080, 1920
scn.render.resolution_percentage = 100
try:
    scn.view_settings.view_transform = "AgX"
    scn.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
engine = argv[3] if len(argv) > 3 else "EEVEE"
if engine == "CYCLES":
    scn.render.engine = "CYCLES"
    scn.cycles.samples = 96
    scn.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "CUDA"; prefs.get_devices()
        for d in prefs.devices: d.use = True
        scn.cycles.device = "GPU"
    except Exception:
        pass
else:
    scn.render.engine = "BLENDER_EEVEE"
    try:
        scn.eevee.taa_render_samples = 96
        scn.eevee.use_shadows = True
        scn.eevee.use_raytracing = True
    except Exception:
        pass
scn.render.filepath = OUT
if SAVE_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=SAVE_BLEND)
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
