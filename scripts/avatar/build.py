# Builds the realistic David character with MPFB (MakeHuman) and saves david.blend.
# Run: Blender -b --python build.py
import bpy, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.objectservice import ObjectService

OUT = os.path.dirname(os.path.abspath(__file__))
U = os.path.expanduser("~/Library/Application Support/Blender/5.3/extensions/.user/user_default/mpfb/data")

# Empty scene
bpy.ops.wm.read_factory_settings(use_empty=True)

macro = {
    "gender": 1.0, "age": 0.5, "muscle": 0.6, "weight": 0.55, "proportions": 0.6,
    "height": 0.55, "cupsize": 0.5, "firmness": 0.5,
    "race": {"african": 1.0, "asian": 0.0, "caucasian": 0.0},
}
basemesh = HumanService.create_human(macro_detail_dict=macro)
basemesh.name = "David"

# Face shape after David's avatar: rounder, fuller face and cheeks, shorter head
from bl_ext.user_default.mpfb.services.targetservice import TargetService
T = os.path.expanduser("~/Library/Application Support/Blender/5.3/extensions/user_default/mpfb/data/targets")
SHAPE = {
    "head/head-round": 0.55, "head/head-fat-incr": 0.4, "head/head-scale-horiz-incr": 0.2, "head/head-scale-vert-decr": 0.18,
    "cheek/l-cheek-volume-incr": 0.45, "cheek/r-cheek-volume-incr": 0.45, "chin/chin-height-decr": 0.15,
}
for name, weight in SHAPE.items():
    TargetService.load_target(basemesh, f"{T}/{name}.target.gz", weight=weight, name=name.split("/")[1])
    print("TARGET", name, weight)

HumanService.add_builtin_rig(basemesh, "default")
rig = ObjectService.find_object_of_type_amongst_nearest_relatives(basemesh, "Skeleton")
rig.name = "DavidRig"

HumanService.set_character_skin(f"{U}/skins/young_african_male/young_african_male.mhmat", basemesh, skin_type="ENHANCED_SSS")

def add(path, kind, material="MAKESKIN", alt=None):
    obj = HumanService.add_mhclo_asset(path, basemesh, asset_type=kind, subdiv_levels=1, material_type=material, alternative_materials=alt)
    print("ADDED", kind, os.path.basename(path), obj.name if obj else None)
    return obj

add(f"{U}/eyes/high-poly/high-poly.mhclo", "eyes", material="PROCEDURAL_EYES")
add(f"{U}/eyebrows/eyebrow001/eyebrow001.mhclo", "eyebrows")
add(f"{U}/eyelashes/eyelashes01/eyelashes01.mhclo", "eyelashes")
add(f"{U}/teeth/teeth_base/teeth_base.mhclo", "teeth")
add(f"{U}/tongue/tongue01/tongue01.mhclo", "tongue")
beard = add(f"{U}/clothes/wdg_scruffy_beard/wdg_scruffy_beard.mhclo", "Clothes")
shirt = add(f"{U}/clothes/male_casualsuit01/male_casualsuit01.mhclo", "Clothes")

bpy.ops.wm.save_as_mainfile(filepath=f"{OUT}/david.blend")
print("SAVED", [o.name for o in bpy.data.objects])
