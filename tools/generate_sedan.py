"""Generate the first PleccativeTA 3 low-poly exterior-only sedan asset."""
import trimesh
import numpy as np
from pathlib import Path

scene = trimesh.Scene()

def material(name, color):
    return trimesh.visual.material.PBRMaterial(name=name, baseColorFactor=color, metallicFactor=0.15, roughnessFactor=0.72)

BODY = material('Paint | Deep Blue', [32, 86, 145, 255])
GLASS = material('Glass | Dark Smoke', [24, 34, 43, 255])
RUBBER = material('Rubber', [25, 27, 30, 255])
RIM = material('Wheel | Alloy', [150, 160, 170, 255])
LAMP = material('Lamp | Warm White', [245, 235, 195, 255])
TAIL = material('Lamp | Red', [180, 32, 28, 255])
TRIM = material('Trim | Graphite', [48, 52, 57, 255])

def add_box(name, extents, pos, mat):
    mesh = trimesh.creation.box(extents=extents)
    mesh.apply_translation(pos)
    mesh.visual = trimesh.visual.TextureVisuals(material=mat)
    scene.add_geometry(mesh, node_name=name, geom_name=name)

# Coordinate convention: +X forward, +Y left, +Z up.
add_box('Body_Main', (3.55, 1.62, 0.62), (0.0, 0.0, 0.76), BODY)
add_box('Hood', (1.05, 1.58, 0.18), (1.28, 0.0, 1.10), BODY)
add_box('Trunk', (0.72, 1.56, 0.20), (-1.42, 0.0, 1.08), BODY)
add_box('Cabin_Roof', (1.62, 1.34, 0.72), (-0.05, 0.0, 1.58), BODY)
add_box('Windshield_Front', (0.10, 1.27, 0.55), (0.83, 0.0, 1.52), GLASS)
add_box('Windshield_Rear', (0.10, 1.27, 0.48), (-0.91, 0.0, 1.51), GLASS)

for side, label in [(-1, 'Right'), (1, 'Left')]:
    add_box(f'{label}_Window_Front', (0.70, 0.045, 0.48), (0.38, side*0.68, 1.60), GLASS)
    add_box(f'{label}_Window_Rear', (0.62, 0.045, 0.46), (-0.43, side*0.68, 1.60), GLASS)
    add_box(f'{label}_Mirror', (0.22, 0.18, 0.13), (0.78, side*0.88, 1.39), TRIM)
    add_box(f'{label}_Handle_F', (0.22, 0.045, 0.055), (0.32, side*0.83, 1.03), TRIM)
    add_box(f'{label}_Handle_R', (0.20, 0.045, 0.055), (-0.66, side*0.83, 1.03), TRIM)

add_box('Front_Bumper', (0.18, 1.68, 0.22), (1.82, 0.0, 0.53), TRIM)
add_box('Rear_Bumper', (0.18, 1.68, 0.22), (-1.82, 0.0, 0.53), TRIM)
add_box('Front_Grille', (0.035, 0.62, 0.20), (1.92, 0.0, 0.79), TRIM)

for side, label in [(-1, 'Right'), (1, 'Left')]:
    add_box(f'Headlight_{label}', (0.055, 0.36, 0.15), (1.90, side*0.56, 0.91), LAMP)
    add_box(f'Taillight_{label}', (0.055, 0.34, 0.18), (-1.91, side*0.57, 0.88), TAIL)

for x, axle in [(1.12, 'Front'), (-1.18, 'Rear')]:
    for side, label in [(-1, 'Right'), (1, 'Left')]:
        wheel = trimesh.creation.cylinder(radius=0.43, height=0.22, sections=12)
        wheel.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2, [1, 0, 0]))
        wheel.apply_translation([x, side*0.82, 0.48])
        wheel.visual = trimesh.visual.TextureVisuals(material=RUBBER)
        name = f'Wheel_{axle}_{label}'
        scene.add_geometry(wheel, node_name=name, geom_name=name)

        hub = trimesh.creation.cylinder(radius=0.23, height=0.235, sections=10)
        hub.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2, [1, 0, 0]))
        hub.apply_translation([x, side*0.82, 0.48])
        hub.visual = trimesh.visual.TextureVisuals(material=RIM)
        scene.add_geometry(hub, node_name=f'{name}_Hub', geom_name=f'{name}_Hub')

# Batch geometry by material to reduce draw calls.
merged = trimesh.Scene()
by_material = {}
for geom in scene.geometry.values():
    mat = geom.visual.material
    by_material.setdefault(mat.name, []).append(geom)

for mat_name, parts in by_material.items():
    combined = trimesh.util.concatenate(parts)
    combined.visual = trimesh.visual.TextureVisuals(material=parts[0].visual.material)
    merged.add_geometry(combined, node_name=mat_name.replace(' ', '_'), geom_name=mat_name.replace(' ', '_'))

output = Path(__file__).with_name('pleccative_sedan_001.glb')
merged.export(output, file_type='glb')
print(f'Wrote {output} ({output.stat().st_size} bytes)')
print(f'Material batches: {len(merged.geometry)}')
print(f'Triangles: {sum(len(mesh.faces) for mesh in merged.geometry.values())}')
