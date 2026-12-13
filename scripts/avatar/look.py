# Look pass on david.blend: darker skin, brown eyes, strand beard instead of the card beard.
# Run: Blender -b david.blend --python look.py   (saves david_look.blend)
import bpy, os
import numpy as np
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
body = bpy.data.objects["David"]

# Skin: deeper brown, less red. Every skin slot (body, lips, ears...) has its own group node.
for mat in body.data.materials:
    for nd in mat.node_tree.nodes:
        if nd.type == "GROUP" and "colorMixIn" in nd.inputs:
            gi = nd.inputs
            gi["colorMixIn"].default_value = (0.09, 0.07, 0.06, 1)
            gi["colorMixInStrength"].default_value = 0.42
            gi["SSS radius R"].default_value = 0.5
            if mat.name.endswith("lips"):
                gi["Pore strength"].default_value = 0.03
                gi["Roughness"].default_value = 0.5
            gi["Brightness"].default_value = -0.02
            gi["Contrast"].default_value = 0.06
            gi["Roughness"].default_value = 0.5
            gi["Clearcoat"].default_value = 0.02
            gi["SSS strength"].default_value = 0.15

# Eyes: warm dark brown
eyes = bpy.data.objects["David.high-poly"]
eg = [n for n in eyes.data.materials[0].node_tree.nodes if n.type == "GROUP"][0].inputs
eg["IrisMajorColor"].default_value = (0.06, 0.028, 0.012, 1)
eg["IrisMinorColor"].default_value = (0.035, 0.016, 0.008, 1)
eg["IrisSection4Color"].default_value = (0.02, 0.01, 0.006, 1)
eg["EyeWhiteColor"].default_value = (0.86, 0.83, 0.79, 1)

# Remove the low poly card beard
card = bpy.data.objects.get("David.wdg_scruffy_beard")
if card:
    bpy.data.objects.remove(card, do_unlink=True)

# Beard region, measured on the shaped body (basis plus every shape key at its value)
me = body.data
n = len(me.vertices)
co = np.zeros(n * 3)
me.vertices.foreach_get("co", co)
co = co.reshape(n, 3)
if me.shape_keys:
    basis = me.shape_keys.reference_key
    b = np.zeros(n * 3); basis.data.foreach_get("co", b); b = b.reshape(n, 3)
    co = b.copy()
    for k in me.shape_keys.key_blocks:
        if k == basis or k.value == 0 or k.mute:
            continue
        kc = np.zeros(n * 3); k.data.foreach_get("co", kc)
        co += k.value * (kc.reshape(n, 3) - b)
mw = np.array(body.matrix_world)
co = co @ mw[:3, :3].T + mw[:3, 3]

def weights(name):
    g = body.vertex_groups.get(name)
    w = np.zeros(n)
    if g:
        for v in me.vertices:
            for e in v.groups:
                if e.group == g.index:
                    w[v.index] = e.weight
    return w

head_w = np.maximum(weights("head"), weights("jaw"))
lips_w = weights("lips")
mouth = co[weights("joint-mouth") > 0.5].mean(axis=0)
lipc = co[lips_w > 0.5].mean(axis=0)
headm = head_w > 0.5
front_y = co[headm][:, 1].min()
nose_tip = co[headm][np.argmin(co[headm][:, 1])]
print("MOUTH", mouth.round(4), "LIPS", lipc.round(4), "NOSETIP", nose_tip.round(4), "LIPZRANGE", co[lips_w > 0.5][:, 2].min().round(4), co[lips_w > 0.5][:, 2].max().round(4))

x, y, z = co[:, 0], co[:, 1], co[:, 2]
# Landmarks from the real lips and nose (the mouth joint sits inside the head)
lip = co[lips_w > 0.5]
mx, my = 0.0, lip[:, 1].min()
lip_top, lip_bottom = lip[:, 2].max(), lip[:, 2].min()
nose_bottom = nose_tip[2] - 0.006
side = np.abs(x - mx)
in_head = head_w > 0.3
front = y < my + 0.16
chin = (z > lip_bottom - 0.06) & (z < lip_bottom - 0.004) & (lips_w < 0.2)
corners = (side > 0.026) & (z >= lip_bottom - 0.004) & (z < lip_top + 0.006) & (lips_w < 0.15)
jawline = (side > 0.045) & (z >= lip_top + 0.006) & (z < lip_top + 0.03) & (y > my + 0.035)
burns = (side > 0.062) & (z >= lip_top + 0.03) & (z < lip_top + 0.075) & (y > my + 0.075)
must = (side < 0.03) & (z > lip_top + 0.001) & (z < nose_bottom) & (y < my + 0.03)
region = in_head & front & (chin | corners | jawline | burns | must)
print("BEARD VERTS", int(region.sum()))

vg = body.vertex_groups.new(name="beard")
idx = [int(i) for i in np.nonzero(region)[0]]
vg.add(idx, 1.0, "REPLACE")

hair = bpy.data.materials.new("BeardHair")
hair.use_nodes = True
nt = hair.node_tree
for node in list(nt.nodes):
    if node.type != "OUTPUT_MATERIAL":
        nt.nodes.remove(node)
hb = nt.nodes.new("ShaderNodeBsdfHairPrincipled")
hb.parametrization = "MELANIN"
hb.inputs["Melanin"].default_value = 1.0
hb.inputs["Melanin Redness"].default_value = 0.15
hb.inputs["Roughness"].default_value = 0.55
hb.inputs["Coat"].default_value = 0.0
nt.links.new(hb.outputs[0], nt.nodes["Material Output"].inputs[0])

# Geometry nodes beard: strands grown from the body's evaluated surface inside the
# "beard" vertex group, so they follow the smile and the jaw.
tree = bpy.data.node_groups.new("BeardStrands", "GeometryNodeTree")
tree.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
N = tree.nodes
L = tree.links
def node(t, **props):
    nd = N.new(t)
    for k, v in props.items():
        setattr(nd, k, v)
    return nd
out = node("NodeGroupOutput")
info = node("GeometryNodeObjectInfo", transform_space="RELATIVE")
info.inputs["Object"].default_value = body
attr = node("GeometryNodeInputNamedAttribute", data_type="FLOAT")
attr.inputs["Name"].default_value = "beard"
dist = node("GeometryNodeDistributePointsOnFaces", distribute_method="RANDOM")

L.new(info.outputs["Geometry"], dist.inputs["Mesh"])
mul = node("ShaderNodeMath", operation="MULTIPLY")
mul.inputs[1].default_value = 520000.0
L.new(attr.outputs["Attribute"], mul.inputs[0])
L.new(mul.outputs[0], dist.inputs["Density"])
line = node("GeometryNodeCurvePrimitiveLine")
line.inputs["Start"].default_value = (0, 0, 0)
line.inputs["End"].default_value = (0, 0, 0.0075)
res = node("GeometryNodeResampleCurve")
res.inputs["Count"].default_value = 3
L.new(line.outputs[0], res.inputs[0])
# Strand direction: out of the skin and down, as beard hair grows
mix = node("ShaderNodeVectorMath", operation="MULTIPLY_ADD")
L.new(dist.outputs["Normal"], mix.inputs[0])
mix.inputs[1].default_value = (0.55, 0.55, 0.55)
mix.inputs[2].default_value = (0.0, 0.0, -0.8)
align = node("FunctionNodeAlignRotationToVector", axis="Z")
L.new(mix.outputs[0], align.inputs["Vector"])
rnd = node("FunctionNodeRandomValue", data_type="FLOAT")
rnd.inputs["Min"].default_value = 0.55
rnd.inputs["Max"].default_value = 1.25
inst = node("GeometryNodeInstanceOnPoints")
L.new(dist.outputs["Points"], inst.inputs["Points"])
L.new(res.outputs[0], inst.inputs["Instance"])
L.new(align.outputs[0], inst.inputs["Rotation"])
L.new(rnd.outputs["Value"], inst.inputs["Scale"])
real = node("GeometryNodeRealizeInstances")
L.new(inst.outputs[0], real.inputs[0])
rad = node("GeometryNodeSetCurveRadius")
rad.inputs["Radius"].default_value = 0.00006
L.new(real.outputs[0], rad.inputs[0])
setm = node("GeometryNodeSetMaterial")
setm.inputs["Material"].default_value = hair
L.new(rad.outputs[0], setm.inputs[0])
L.new(setm.outputs[0], out.inputs[0])

carrier = bpy.data.objects.new("DavidBeard", bpy.data.hair_curves.new("DavidBeardHair"))
bpy.context.scene.collection.objects.link(carrier)
carrier.matrix_world = body.matrix_world.copy()
gn = carrier.modifiers.new("Beard", "NODES")
gn.node_group = tree

bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/david_look.blend")
print("SAVED LOOK")
