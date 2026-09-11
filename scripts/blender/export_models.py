"""ส่งออกโมเดลที่แก้ใน Blender เป็น GLB โดยไม่สร้างหรือแก้รูปทรงโมเดล"""
from pathlib import Path
import bpy

MODELS = Path(__file__).resolve().parents[2] / "models"


def export_web_model(name):
    """รวม mesh เพื่อให้เว็บโหลดเร็ว แล้วส่งออก GLB โดยไม่บันทึกทับ .blend"""
    scene = bpy.context.scene
    mesh_objects = [obj for obj in scene.objects if obj.type in {"MESH", "FONT"}]
    if not mesh_objects:
        raise RuntimeError(f"ไม่พบ mesh ใน {name}.blend")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in mesh_objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objects[0]
    bpy.ops.object.convert(target="MESH")

    groups = {}
    for obj in [item for item in scene.objects if item.type == "MESH"]:
        key = next(
            (
                f"Project_{index}"
                for index in range(4)
                if obj.name.startswith(f"Project_{index}_")
            ),
            "Environment",
        )
        key = next(
            (
                landmark
                for landmark in [
                    "Home",
                    "Projects",
                    "Skills",
                    "Growth",
                    "Leadership",
                    "Contact",
                ]
                if obj.name.startswith(landmark + "_")
            ),
            key,
        )
        material_name = obj.data.materials[0].name if obj.data.materials else "none"
        groups.setdefault((key, material_name), []).append(obj)

    for (prefix, material_name), objects in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects) > 1:
            bpy.ops.object.join()
        objects[0].name = prefix + "__" + material_name

    bpy.ops.export_scene.gltf(
        filepath=str(MODELS / (name + ".glb")),
        export_format="GLB",
        export_cameras=False,
        export_lights=False,
        export_apply=True,
    )
    print("EXPORTED", name, flush=True)


for name in ["coastal-city", "projects-room"]:
    bpy.ops.wm.open_mainfile(filepath=str(MODELS / (name + ".blend")))
    export_web_model(name)
