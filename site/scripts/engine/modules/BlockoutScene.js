export const BlockoutScene = {
  id: "pleccative.blockout-scene",
  initialize({ THREE, scene }) {
    const group = new THREE.Group();
    group.name = "PleccativeBlockoutScene";

    const grid = new THREE.GridHelper(80, 80, 0x53657b, 0x273443);
    grid.position.y = -0.025;
    group.add(grid);

    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(3, 0.25, 3),
      new THREE.MeshStandardMaterial({ color: 0x35495f, roughness: 0.88, metalness: 0.05 })
    );
    platform.position.y = 0.125;
    platform.name = "PrototypePlatform";
    group.add(platform);

    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 1.5, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x9bbbe8, roughness: 0.55, metalness: 0.15 })
    );
    marker.position.set(0, 1, 0);
    marker.name = "PrototypeMarker";
    group.add(marker);

    scene.add(new THREE.HemisphereLight(0xc6dcff, 0x27303b, 2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 9, 6);
    scene.add(keyLight);
    scene.add(group);
    this.group = group;
    this.marker = marker;
  },
  update(deltaSeconds) {
    if (this.marker) this.marker.rotation.y += deltaSeconds * 0.35;
  },
  dispose({ scene }) {
    if (this.group) {
      this.group.traverse((object) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material)
          ? object.material
          : object.material ? [object.material] : [];
        for (const material of materials) material.dispose?.();
      });
      scene.remove(this.group);
    }
    this.group = null;
    this.marker = null;
  }
};
