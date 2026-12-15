"""Generate the first PleccativeTA 3 exterior-only low-poly sedan."""
import trimesh
import numpy as np
from pathlib import Path

scene = trimesh.Scene()

def mat(name, rgba, metallic=0.1, roughness=0.75):
    return trimesh.visual.material.PBRMaterial(name=name, baseColorFactor=rgba, metallicFactor=metallic, roughnessFactor=roughness)

BODY=mat("Paint | Deep Blue",[32,86,145,255],0.25,0.58)
GLASS=mat("Glass | Dark Smoke",[19,29,39,255],0.15,0.3)
RUBBER=mat("Rubber",[20,22,25,255])
RIM=mat("Wheel | Alloy",[155,165,175,255],0.7,0.35)
LAMP=mat("Lamp | Warm White",[245,235,195,255],0.1,0.3)
TAIL=mat("Lamp | Red",[190,28,24,255],0.1,0.35)
TRIM=mat("Trim | Graphite",[43,48,54,255],0.2,0.65)

def add_mesh(name, vertices, faces, material):
    mesh=trimesh.Trimesh(vertices=np.asarray(vertices,float),faces=np.asarray(faces,dtype=np.int64),process=True)
    mesh.visual=trimesh.visual.TextureVisuals(material=material)
    scene.add_geometry(mesh,node_name=name,geom_name=name)

def box(name, extents, pos, material):
    mesh=trimesh.creation.box(extents=extents)
    mesh.apply_translation(pos)
    mesh.visual=trimesh.visual.TextureVisuals(material=material)
    scene.add_geometry(mesh,node_name=name,geom_name=name)

def extruded_profile(name, profile, half_width, material):
    n=len(profile)
    vertices=[(x,-half_width,z) for x,z in profile]+[(x,half_width,z) for x,z in profile]
    faces=[]
    for i in range(1,n-1):
        faces.extend(((0,i,i+1),(n,n+i+1,n+i)))
    for i in range(n):
        j=(i+1)%n
        faces.extend(((i,j,n+j),(i,n+j,n+i)))
    add_mesh(name,vertices,faces,material)

# Axis convention: +X forward, +Y left, +Z up.
extruded_profile("Body_Exterior",[(-1.92,.52),(-1.82,.94),(-1.48,1.12),(1.28,1.12),(1.76,.94),(1.91,.55)],.88,BODY)
extruded_profile("Cabin_Exterior",[(-1.02,1.02),(-.56,1.79),(.53,1.79),(1.02,1.02)],.68,BODY)

for side,label in [(-1,"Right"),(1,"Left")]:
    y=side*.692
    add_mesh(f"{label}_Side_Window_Front",[(.91,y,1.16),(.48,y,1.68),(.05,y,1.68),(.05,y,1.16)],[(0,1,2),(0,2,3)],GLASS)
    add_mesh(f"{label}_Side_Window_Rear",[(-.10,y,1.16),(-.10,y,1.68),(-.48,y,1.68),(-.91,y,1.16)],[(0,1,2),(0,2,3)],GLASS)
    box(f"{label}_Mirror",(.20,.16,.12),(.88,side*.91,1.34),TRIM)
    box(f"{label}_Door_Handle_Front",(.19,.035,.045),(.28,side*.89,1.08),TRIM)
    box(f"{label}_Door_Handle_Rear",(.18,.035,.045),(-.62,side*.89,1.08),TRIM)

add_mesh("Windshield_Front",[(1.02,-.60,1.08),(1.02,.60,1.08),(.53,.60,1.78),(.53,-.60,1.78)],[(0,1,2),(0,2,3)],GLASS)
add_mesh("Windshield_Rear",[(-1.02,-.60,1.08),(-.56,-.60,1.78),(-.56,.60,1.78),(-1.02,.60,1.08)],[(0,1,2),(0,2,3)],GLASS)

box("Front_Bumper",(.16,1.78,.20),(1.87,0,.55),TRIM)
box("Rear_Bumper",(.16,1.78,.20),(-1.88,0,.55),TRIM)
box("Front_Grille",(.035,.58,.18),(1.94,0,.80),TRIM)
for side,label in [(-1,"Right"),(1,"Left")]:
    box(f"Headlight_{label}",(.055,.32,.14),(1.91,side*.60,.91),LAMP)
    box(f"Taillight_{label}",(.055,.30,.16),(-1.93,side*.60,.84),TAIL)

for x,axle in [(1.18,"Front"),(-1.20,"Rear")]:
    for side,label in [(-1,"Right"),(1,"Left")]:
        wheel=trimesh.creation.cylinder(radius=.42,height=.25,sections=12)
        wheel.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]))
        wheel.apply_translation([x,side*.94,.48])
        wheel.visual=trimesh.visual.TextureVisuals(material=RUBBER)
        scene.add_geometry(wheel,node_name=f"Wheel_{axle}_{label}",geom_name=f"Wheel_{axle}_{label}")
        hub=trimesh.creation.cylinder(radius=.22,height=.265,sections=10)
        hub.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]))
        hub.apply_translation([x,side*.94,.48])
        hub.visual=trimesh.visual.TextureVisuals(material=RIM)
        scene.add_geometry(hub,node_name=f"Hub_{axle}_{label}",geom_name=f"Hub_{axle}_{label}")

# Merge by material: seven draw-ready batches instead of dozens of primitive meshes.
merged=trimesh.Scene()
batches={}
for geom in scene.geometry.values():
    material=geom.visual.material
    batches.setdefault(material.name,[]).append(geom)
for name,parts in batches.items():
    combined=trimesh.util.concatenate(parts)
    combined.visual=trimesh.visual.TextureVisuals(material=parts[0].visual.material)
    merged.add_geometry(combined,node_name=name.replace(" ","_"),geom_name=name.replace(" ","_"))

output=Path(__file__).with_name("pleccative_sedan_001.glb")
merged.export(output,file_type="glb")
print(f"Wrote {output} ({output.stat().st_size} bytes)")
print(f"Material batches: {len(merged.geometry)}")
print(f"Triangles: {sum(len(mesh.faces) for mesh in merged.geometry.values())}")
