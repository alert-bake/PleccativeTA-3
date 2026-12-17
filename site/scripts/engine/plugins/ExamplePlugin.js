export const ExamplePlugin = {
  id: "pleccative.example-rotator",
  version: "1.0.0",
  apiVersion: "1",
  modules: [{
    id: "pleccative.example-rotator.marker",
    dependencies: ["pleccative.blockout-scene"],

    initialize({ THREE, scene }) {
      const geometry = new THREE.OctahedronGeometry(0.45, 0);
      const material = new THREE.MeshStandardMaterial({
        color: 0xffc66d,
        roughness: 0.55,
        metalness: 0.12
      });
      this.mesh = new THREE.Mesh(geometry, material);
      this.mesh.position.set(2.4, 0.55, 0);
      this.mesh.name = "ExamplePluginMarker";
      scene.add(this.mesh);
    },

    update(deltaSeconds) {
      if (this.mesh) this.mesh.rotation.y += deltaSeconds * 0.7;
    },

    dispose({ scene }) {
      if (!this.mesh) return;
      scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
      this.mesh = null;
    }
  }]
};
