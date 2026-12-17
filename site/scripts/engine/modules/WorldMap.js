import { StarterDistrict } from "../maps/StarterDistrict.js";

export const WorldMap = {
  id: "pleccative.world-map",
  dependencies: [],
  initialize({ THREE, scene, camera }) {
    const definition = StarterDistrict;
    const root = new THREE.Group();
    root.name = `WorldMap:${definition.id}`;

    const material = (color, roughness = 0.92) =>
      new THREE.MeshStandardMaterial({ color, roughness });

    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(definition.bounds.width, definition.ground.thickness, definition.bounds.depth),
      material(definition.ground.color)
    );
    ground.position.y = -definition.ground.thickness / 2;
    ground.receiveShadow = false;
    root.add(ground);

    const roadMaterial = material(definition.roads.color, 1);
    const lineMaterial = material(definition.roads.lineColor, 1);
    const sidewalkMaterial = material(definition.sidewalks.color, 1);
    const roadWidth = definition.roads.width;
    const half = definition.bounds.width / 2;

    for (const center of definition.roads.centers) {
      const verticalRoad = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, definition.bounds.depth),
        roadMaterial
      );
      verticalRoad.rotation.x = -Math.PI / 2;
      verticalRoad.position.set(center, 0.012, 0);
      root.add(verticalRoad);

      const horizontalRoad = new THREE.Mesh(
        new THREE.PlaneGeometry(definition.bounds.width, roadWidth),
        roadMaterial
      );
      horizontalRoad.rotation.x = -Math.PI / 2;
      horizontalRoad.position.set(0, 0.013, center);
      root.add(horizontalRoad);

      const verticalMarking = new THREE.Mesh(
        new THREE.PlaneGeometry(0.16, definition.bounds.depth),
        lineMaterial
      );
      verticalMarking.rotation.x = -Math.PI / 2;
      verticalMarking.position.set(center, 0.025, 0);
      root.add(verticalMarking);

      const horizontalMarking = new THREE.Mesh(
        new THREE.PlaneGeometry(definition.bounds.width, 0.16),
        lineMaterial
      );
      horizontalMarking.rotation.x = -Math.PI / 2;
      horizontalMarking.position.set(0, 0.026, center);
      root.add(horizontalMarking);
    }

    // Sidewalk strips border each block's road-facing edges.
    for (const center of definition.roads.centers) {
      for (const side of [-1, 1]) {
        const offset = roadWidth / 2 + definition.sidewalks.width / 2;
        for (const axis of ["x", "z"]) {
          const strip = new THREE.Mesh(
            new THREE.BoxGeometry(
              axis === "x" ? definition.bounds.width : definition.sidewalks.width,
              0.18,
              axis === "z" ? definition.bounds.depth : definition.sidewalks.width
            ),
            sidewalkMaterial
          );
          strip.position.set(
            axis === "x" ? 0 : center + side * offset,
            0.09,
            axis === "z" ? 0 : center + side * offset
          );
          root.add(strip);
        }
      }
    }

    const buildingMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      vertexColors: true
    });
    const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
    const buildingInstances = new THREE.InstancedMesh(
      buildingGeometry,
      buildingMaterial,
      definition.buildings.length
    );
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const color = new THREE.Color();

    definition.buildings.forEach((building, index) => {
      position.set(building.x, building.height / 2, building.z);
      scale.set(building.width, building.height, building.depth);
      matrix.compose(position, quaternion, scale);
      buildingInstances.setMatrixAt(index, matrix);
      buildingInstances.setColorAt(index, color.setHex(building.color));
    });
    buildingInstances.instanceMatrix.needsUpdate = true;
    if (buildingInstances.instanceColor) buildingInstances.instanceColor.needsUpdate = true;
    buildingInstances.castShadow = false;
    buildingInstances.receiveShadow = false;
    root.add(buildingInstances);

    // Roof caps give the low-poly blockout a readable silhouette.
    const roofGeometry = new THREE.BoxGeometry(1, 0.35, 1);
    const roofMaterial = material(0x454c52);
    for (const building of definition.buildings) {
      const roof = new THREE.Mesh(roofGeometry, roofMaterial);
      roof.scale.set(building.width + 0.25, 1, building.depth + 0.25);
      roof.position.set(building.x, building.height + 0.16, building.z);
      root.add(roof);
    }

    const lampMaterial = material(0xd8c99a);
    const poleMaterial = material(0x343b40);
    const poleGeometry = new THREE.CylinderGeometry(0.09, 0.13, 4.2, 6);
    const lampGeometry = new THREE.SphereGeometry(0.28, 6, 5);
    for (const lamp of definition.streetlights) {
      const pole = new THREE.Mesh(poleGeometry, poleMaterial);
      pole.position.set(lamp.x, 2.1, lamp.z);
      root.add(pole);
      const bulb = new THREE.Mesh(lampGeometry, lampMaterial);
      bulb.position.set(lamp.x, 4.25, lamp.z);
      root.add(bulb);
    }

    const spawnMarker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16),
      material(0x65c6a4, 0.65)
    );
    spawnMarker.position.set(definition.spawn.x, 0.12, definition.spawn.z);
    root.add(spawnMarker);

    const ambient = new THREE.HemisphereLight(0xc6dcff, 0x354039, 1.8);
    const sun = new THREE.DirectionalLight(0xffe2bd, 2.4);
    sun.position.set(-35, 65, 25);
    scene.add(ambient, sun, root);

    camera.position.set(72, 66, 78);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix?.();

    this.root = root;
    this.definition = definition;
  },
  dispose({ scene }) {
    if (!this.root) return;
    scene.remove(this.root);
    this.root = null;
    this.definition = null;
  }
};
