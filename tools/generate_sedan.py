"""Generate a deliberately simple PleccativeTA 3 car blockout."""
from pathlib import Path
import trimesh

scene = trimesh.Scene()

def box(name, size, position, color):
    mesh = trimesh.creation.box(extents=size)
    mesh.apply_translation(position)
    mesh.visual.face_colors = color
    scene.add_geometry(mesh, node_name=name, geom_name=name)

BLUE = [48, 105, 165, 255]
GLASS = [32, 43, 55, 255]
TIRE = [22, 24, 27, 255]
LAMP = [240, 224, 170, 255]

# +X forward, +Y left, +Z up.
box("Main_Body", (3.4, 1.45, 0.62), (0, 0, 0.73), BLUE)
box("Cabin", (1.55, 1.22, 0.68), (-0.12, 0, 1.36), BLUE)
box("Front_Window", (0.06, 1.05, 0.42), (0.68, 0, 1.39), GLASS)
box("Rear_Window", (0.06, 1.05, 0.42), (-0.92, 0, 1.39), GLASS)

for side, label in [(-1, "Near"), (1, "Far")]:
    box(f"{label}_Side_Window", (1.05, 0.04, 0.38), (-0.12, side * 0.62, 1.40), GLASS)
    box(f"{label}_Headlight", (0.06, 0.26, 0.13), (1.73, side * 0.45, 0.78), LAMP)

for x, axle in [(1.08, "Front"), (-1.12, "Rear")]:
    for side, side_name in [(-1, "Near"), (1, "Far")]:
        wheel = trimesh.creation.cylinder(radius=0.38, height=0.28, sections=8)
        wheel.apply_transform(trimesh.transformations.rotation_matrix(1.57079632679, [1, 0, 0]))
        wheel.apply_translation([x, side * 0.88, 0.40])
        wheel.visual.face_colors = TIRE
        scene.add_geometry(wheel, node_name=f"{axle}_{side_name}_Wheel", geom_name=f"{axle}_{side_name}_Wheel")

output = Path(__file__).with_name("pleccative_car_simple_001.glb")
scene.export(output, file_type="glb")
print(f"Wrote {output} ({output.stat().st_size} bytes)")
print(f"Triangles: {sum(len(mesh.faces) for mesh in scene.geometry.values())}")
