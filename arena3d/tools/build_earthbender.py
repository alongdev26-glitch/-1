# Blender: builds the original "Earthbender warrior" (from the concept images) procedurally, skins it to a Mixamo-named skeleton, exports GLB.
# usage: python3 build_earthbender.py <out.glb>
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
out = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
H2 = lambda h: tuple(((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)) + (1,)
def mat(name, hexc, rough=0.75, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = H2(hexc); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return m
M = dict(skin=mat('skin', 0xc98a5a), hair=mat('hair', 0x3a2618), green=mat('green', 0x3f8a3a), gold=mat('gold', 0xe0b040, 0.5, 0.3), brown=mat('brown', 0x5a3a22),
         pants=mat('pants', 0x5e4630), armor=mat('armor', 0x2f6b43, 0.45, 0.35), stone=mat('stone', 0x8a867c, 0.9), tat=mat('tat', 0x7a4a2a), eye=mat('eye', 0x1a120c, 0.3), white=mat('white', 0xf0f0f0, 0.3))
parts = []   # (object, bone, material)
def add(obj, bone, m):
    obj.data.materials.append(M[m]); parts.append((obj, bone))
    for p in obj.data.polygons: p.use_smooth = True
    return obj
def sphere(c, r, sc=(1, 1, 1), seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=c); o = bpy.context.object; o.scale = sc
    bpy.ops.object.transform_apply(scale=True); return o
def limb(a, b, r0, r1, seg=16):    # tapered tube from a to b
    a, b = Vector(a), Vector(b); d = b - a; L = d.length
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r0, radius2=r1, depth=L, location=(a + b) / 2, end_fill_type='NOTHING')
    o = bpy.context.object; o.rotation_euler = Vector((0, 0, 1)).rotation_difference(d).to_euler(); bpy.ops.object.transform_apply(rotation=True); return o
def box(c, s, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=c); o = bpy.context.object; o.scale = (s[0] / 2, s[1] / 2, s[2] / 2); o.rotation_euler = rot; bpy.ops.object.transform_apply(scale=True, rotation=True)
    bev = o.modifiers.new('b', 'BEVEL'); bev.width = min(s) * 0.25; bev.segments = 2; bpy.ops.object.modifier_apply(modifier='b'); return o
def torus(c, R, r, sc=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=c, major_segments=28, minor_segments=8); o = bpy.context.object; o.scale = sc; o.rotation_euler = rot; bpy.ops.object.transform_apply(scale=True, rotation=True); return o

# ---- body (A-bit T-pose, facing -Y, Z up, 1.8 m) ----
Z = lambda z: z
for side, sx in (('Left', 1), ('Right', -1)):
    # legs
    add(limb((sx * 0.10, 0, 0.95), (sx * 0.11, 0, 0.52), 0.125, 0.09), side + 'UpLeg', 'pants')
    add(limb((sx * 0.11, 0, 0.55), (sx * 0.11, 0, 0.09), 0.085, 0.062), side + 'Leg', 'skin')
    add(torus((sx * 0.11, 0, 0.50), 0.118, 0.03), side + 'Leg', 'pants')        # rolled cuff
    add(sphere((sx * 0.11, -0.06, 0.05), 0.08, (0.85, 1.8, 0.65)), side + 'Foot', 'skin')
    # arms (T-pose)
    add(sphere((sx * 0.22, 0, 1.52), 0.1), side + 'Arm', 'skin')
    add(limb((sx * 0.22, 0, 1.52), (sx * 0.52, 0, 1.52), 0.085, 0.07), side + 'Arm', 'skin')
    add(limb((sx * 0.52, 0, 1.52), (sx * 0.80, 0, 1.52), 0.07, 0.055), side + 'ForeArm', 'skin')
    add(sphere((sx * 0.88, 0, 1.52), 0.06, (1.5, 0.75, 1.0)), side + 'Hand', 'skin')
    add(limb((sx * 0.72, 0, 1.52), (sx * 0.80, 0, 1.52), 0.085, 0.078), side + 'ForeArm', 'stone')   # stone bracer
    add(torus((sx * 0.37, 0, 1.52), 0.082, 0.012, rot=(0, math.pi / 2, 0)), side + 'Arm', 'tat')
    add(torus((sx * 0.62, 0, 1.52), 0.066, 0.012, rot=(0, math.pi / 2, 0)), side + 'ForeArm', 'tat')
add(limb((0, 0, 0.95), (0, 0, 1.12), 0.2, 0.23), 'Hips', 'pants')
add(limb((0, 0, 1.12), (0, 0, 1.60), 0.22, 0.26), 'Spine1', 'skin')
add(sphere((0, 0, 1.56), 0.26, (1, 0.7, 0.62)), 'Spine2', 'skin')
add(limb((0, 0, 1.60), (0, 0, 1.70), 0.08, 0.07), 'Neck', 'skin')
add(sphere((0, 0, 1.78), 0.115, (0.92, 1.0, 1.08)), 'Head', 'skin')
add(sphere((0, 0.016, 1.82), 0.118, (0.96, 1.0, 0.98)), 'Head', 'hair')        # hair cap (a bit larger, hidden behind face by the face being forward)
for sx in (1, -1):
    add(sphere((sx * 0.037, -0.095, 1.795), 0.014, (1, 0.5, 1)), 'Head', 'eye')
    add(sphere((sx * 0.105, 0, 1.775), 0.025, (0.4, 0.6, 1)), 'Head', 'skin')      # ear
add(sphere((0, -0.105, 1.765), 0.016, (0.9, 1, 1)), 'Head', 'skin')                # nose
add(sphere((0.11, 0.01, 1.76), 0.03), 'Head', 'hair'); add(sphere((0.115, 0.01, 1.70), 0.027), 'Head', 'hair'); add(sphere((0.115, 0.01, 1.65), 0.024), 'Head', 'hair')  # braid on the right side
# ---- clothes ----
add(limb((0, 0, 1.02), (0, 0, 1.64), 0.245, 0.275), 'Spine1', 'green')            # tunic body
add(torus((0, 0, 1.64), 0.275, 0.014, sc=(1, 0.74, 1)), 'Spine2', 'gold')
add(torus((0, 0, 1.03), 0.245, 0.014, sc=(1, 0.8, 1)), 'Hips', 'gold')
for zz in (1.30,): pass
add(box((0, -0.22, 0.76), (0.34, 0.035, 0.52)), 'Hips', 'green'); add(box((0, 0.22, 0.76), (0.34, 0.035, 0.52)), 'Hips', 'green')   # tunic front/back panels
add(box((0, -0.24, 0.78), (0.05, 0.02, 0.5)), 'Hips', 'gold')
add(torus((0, 0, 1.06), 0.255, 0.045, sc=(1, 0.84, 1)), 'Hips', 'brown')            # belt
add(box((0.17, -0.19, 1.06), (0.09, 0.06, 0.12)), 'Hips', 'brown'); add(box((-0.17, -0.19, 1.06), (0.09, 0.06, 0.12)), 'Hips', 'brown')
add(sphere((0, -0.24, 0.97), 0.05, (1, 0.6, 1.2)), 'Hips', 'stone')                # pendant
add(limb((0.20, -0.17, 1.62), (-0.17, -0.2, 1.05), 0.025, 0.025, 8), 'Spine1', 'brown')  # strap
add(sphere((0.28, 0, 1.58), 0.15, (1, 1.05, 0.85)), 'LeftShoulder', 'armor')           # shoulder armor (character's left)
add(torus((0.28, 0, 1.54), 0.145, 0.014, rot=(math.pi / 2, 0, 0)), 'LeftShoulder', 'gold')

# ---- armature ----
bpy.ops.object.armature_add(location=(0, 0, 0)); arm = bpy.context.object; arm.name = 'Armature'; ad = arm.data
bpy.ops.object.mode_set(mode='EDIT'); eb = ad.edit_bones
for b in list(eb): eb.remove(b)
def bone(name, head, tail, parent=None, connect=False):
    b = eb.new('mixamorig:' + name); b.head = head; b.tail = tail
    if parent: b.parent = eb['mixamorig:' + parent]; b.use_connect = connect
    return b
bone('Hips', (0, 0, 0.95), (0, 0, 1.10)); bone('Spine', (0, 0, 1.10), (0, 0, 1.25), 'Hips', True); bone('Spine1', (0, 0, 1.25), (0, 0, 1.42), 'Spine', True)
bone('Spine2', (0, 0, 1.42), (0, 0, 1.60), 'Spine1', True); bone('Neck', (0, 0, 1.60), (0, 0, 1.70), 'Spine2', True); bone('Head', (0, 0, 1.70), (0, 0, 1.92), 'Neck', True)
for side, sx in (('Left', 1), ('Right', -1)):
    bone(side + 'Shoulder', (sx * 0.05, 0, 1.58), (sx * 0.20, 0, 1.52), 'Spine2'); bone(side + 'Arm', (sx * 0.20, 0, 1.52), (sx * 0.52, 0, 1.52), side + 'Shoulder', True)
    bone(side + 'ForeArm', (sx * 0.52, 0, 1.52), (sx * 0.80, 0, 1.52), side + 'Arm', True); bone(side + 'Hand', (sx * 0.80, 0, 1.52), (sx * 0.92, 0, 1.52), side + 'ForeArm', True)
    bone(side + 'UpLeg', (sx * 0.10, 0, 0.95), (sx * 0.11, 0, 0.53), 'Hips'); bone(side + 'Leg', (sx * 0.11, 0, 0.53), (sx * 0.11, 0, 0.09), side + 'UpLeg', True)
    bone(side + 'Foot', (sx * 0.11, 0, 0.09), (sx * 0.11, -0.12, 0.03), side + 'Leg', True); bone(side + 'ToeBase', (sx * 0.11, -0.12, 0.03), (sx * 0.11, -0.2, 0.02), side + 'Foot', True)
bpy.ops.object.mode_set(mode='OBJECT')

# ---- rigid-weight skinning: every part belongs to one bone (smooth joints via a quick weight blend on tubes below) ----
import re
BONEPARENT = {'Hips': None}
for ob, bn in parts:
    ob.vertex_groups.new(name='mixamorig:' + bn).add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
# soften joints: blend weights of arm/leg tubes toward the next bone along the limb axis
def blend(ob, bone_a, bone_b, axis, c0, c1):
    ga = ob.vertex_groups.get('mixamorig:' + bone_a); gb = ob.vertex_groups.get('mixamorig:' + bone_b) or ob.vertex_groups.new(name='mixamorig:' + bone_b)
    for v in ob.data.vertices:
        t = max(0, min(1, (abs(v.co[axis]) - c0) / (c1 - c0))) if axis == 0 else max(0, min(1, (c1 - v.co[axis]) / (c1 - c0)))
        ga.add([v.index], 1 - t, 'REPLACE'); gb.add([v.index], t, 'REPLACE')
for ob, bn in parts:
    if bn in ('LeftArm', 'RightArm') and ob.dimensions.x > 0.25: blend(ob, bn, bn.replace('Arm', 'ForeArm'), 0, 0.44, 0.60)
    if bn in ('LeftUpLeg', 'RightUpLeg'): blend(ob, bn, bn.replace('UpLeg', 'Leg'), 2, 0.50, 0.62)
    if bn == 'Spine1': blend(ob, 'Spine1', 'Spine2', 2, 1.40, 1.58)

bpy.ops.object.select_all(action='DESELECT')
for ob, bn in parts:
    ob.select_set(True)
bpy.context.view_layer.objects.active = parts[0][0]
bpy.ops.object.join(); body = bpy.context.object; body.name = 'earthbender'
# merge materials already assigned per face index via per-object slots (join keeps them)
md = body.modifiers.new('arm', 'ARMATURE'); md.object = arm; body.parent = arm
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=False, export_def_bones=False, export_yup=True)
print('exported', out, 'verts', len(body.data.vertices), 'mats', [m.name for m in body.data.materials])
