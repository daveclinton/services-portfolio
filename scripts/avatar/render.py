# Opens david.blend, applies an expression and a pose, lights it and renders a PNG.
# Run: Blender -b david.blend --python render.py -- <pose> <out.png>
import bpy, os, sys, math
from mathutils import Vector
from bl_ext.user_default.mpfb.services.faceservice import FaceService

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
POSE = args[0] if args else "idle"
OUT = args[1] if len(args) > 1 else "/tmp/out.png"

scene = bpy.context.scene
body = bpy.data.objects["David"]
rig = bpy.data.objects["DavidRig"]

# Expressions, ARKit face units (0..1)
EXPRESSIONS = {
    "idle": {"mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "jawOpen": 0.12, "mouthUpperUpLeft": 0.35, "mouthUpperUpRight": 0.35,
             "mouthLowerDownLeft": 0.2, "mouthLowerDownRight": 0.2, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5,
             "eyeSquintLeft": 0.2, "eyeSquintRight": 0.2},
    "wave": {"mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "jawOpen": 0.16, "mouthUpperUpLeft": 0.5, "mouthUpperUpRight": 0.5,
             "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6,
             "eyeSquintLeft": 0.3, "eyeSquintRight": 0.3, "browInnerUp": 0.2},
    "listening": {"mouthSmileLeft": 0.7, "mouthSmileRight": 0.7, "cheekSquintLeft": 0.3, "cheekSquintRight": 0.3,
                  "eyeLookDownLeft": 0.5, "eyeLookDownRight": 0.5, "browInnerUp": 0.15},
    "thinking": {"mouthPressLeft": 0.2, "mouthPressRight": 0.2, "mouthLeft": 0.3, "mouthSmileLeft": 0.55, "mouthSmileRight": 0.25, "browInnerUp": 0.55,
                 "browOuterUpRight": 0.3, "eyeLookUpLeft": 0.0, "eyeLookUpRight": 0.0, "eyeLookOutLeft": 0.25, "eyeLookInRight": 0.25},
}
FaceService.clear_expression(body)
EXPRESSIONS["blink"] = dict(EXPRESSIONS["idle"], eyeBlinkLeft=1.0, eyeBlinkRight=1.0)
EXPRESSIONS["thinkface"] = EXPRESSIONS["thinking"]
FaceService.set_expression(body, EXPRESSIONS.get(POSE, EXPRESSIONS.get(POSE.rstrip("0123456789"), EXPRESSIONS["idle"])))
FaceService.interpolate_targets(body)

# White shirt
shirt = bpy.data.objects.get("David.male_casualsuit01")
if shirt:
    mat = bpy.data.materials.new("WhiteShirt")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.86, 0.86, 0.84, 1)
    bsdf.inputs["Roughness"].default_value = 0.75
    shirt.data.materials.clear()
    shirt.data.materials.append(mat)

# Pose from a JSON-like dict of bone -> (x, y, z) Euler degrees, in each bone's local space
POSES = {}
try:
    sys.path.insert(0, os.path.dirname(OUT))
except Exception:
    pass
pose_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "poses.py")
if os.path.exists(pose_file):
    ns = {}
    exec(open(pose_file).read(), ns)
    POSES = ns.get("POSES", {})
from mathutils import Matrix
for pb in rig.pose.bones:
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = (1, 0, 0, 0)
bpy.context.view_layer.update()

def aim(name, direction, twist=0):
    pb = rig.pose.bones.get(name)
    if not pb:
        print("NO BONE", name); return
    bpy.context.view_layer.update()
    cur = pb.matrix.copy()
    cur_dir = (cur.to_3x3() @ Vector((0, 1, 0))).normalized()
    q = cur_dir.rotation_difference(Vector(direction).normalized())
    rot = q.to_matrix().to_4x4() @ cur.to_3x3().to_4x4()
    new = Matrix.Translation(cur.translation) @ rot
    if twist:
        new = new @ Matrix.Rotation(math.radians(twist), 4, "Y")
    pb.matrix = new
    bpy.context.view_layer.update()

ORDER = ["clavicle", "shoulder01", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist", "neck01", "head", "eye"]
spec = POSES.get(POSE, POSES.get("base", {}))
for part in ORDER:
    for bone, (direction, twist) in spec.items():
        if bone.split(".")[0] == part:
            aim(bone, direction, twist)
for bone, value in spec.items():
    if bone.split(".")[0] not in ORDER and isinstance(value, tuple) and len(value) == 3 and not isinstance(value[0], tuple):
        pb = rig.pose.bones.get(bone)
        if pb:
            pb.rotation_mode = "XYZ"; pb.rotation_euler = tuple(math.radians(v) for v in value)
bpy.context.view_layer.update()

head = rig.matrix_world @ rig.pose.bones["head"].head
neck = rig.matrix_world @ rig.pose.bones["neck01"].head
print("HEAD", tuple(round(v, 3) for v in head), "NECK", tuple(round(v, 3) for v in neck))

# Camera: head and shoulders, from the front (-Y), slightly above eye level
target = head + Vector((-0.1, 0, -0.07))
cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 72
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
cam.location = target + Vector((0, -1.3, 0.06))
if POSE == "thinkface":
    target = head + Vector((0, 0, 0.0)); cam.location = target + Vector((0, -0.62, 0.03))
direction = target - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

def area(name, loc, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.size = size
    l.color = color
    o = bpy.data.objects.new(name, l)
    scene.collection.objects.link(o)
    o.location = target + Vector(loc)
    o.rotation_euler = (target - o.location).to_track_quat("-Z", "Y").to_euler()

# Soft studio light: big key front left, fill right, rim behind
area("Key", (-0.9, -1.3, 0.25), 60, 2.0, (1.0, 0.96, 0.92))
area("Fill", (1.1, -1.0, 0.1), 18, 1.8, (0.93, 0.96, 1.0))
area("Rim", (0.4, 1.0, 0.7), 35, 1.0, (0.95, 0.97, 1.0))

world = bpy.data.worlds.new("World")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.35, 0.35, 0.38, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.35
scene.world = world

scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.get_devices()
for d in prefs.devices:
    d.use = True
scene.cycles.device = "GPU"
scene.cycles.samples = 128
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 512 if POSE != "thinkface" else 192
scene.render.resolution_y = 512 if POSE != "thinkface" else 192
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
if OUT.endswith(".webp"):
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 82
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
