export const ExperimentalSky = {
  id: "pleccative.experimental-sky",
  initialize({ THREE, scene, events, getSettings }) {
    this.scene = scene;
    this.THREE = THREE;
    this.enabled = false;
    this.previousBackground = scene.background;
    this.previousFog = scene.fog;
    this.apply = ({ name, value }) => {
      if (name !== "experimentalSkyExistence") return;
      this.enabled = Boolean(value);
      scene.background = this.enabled ? new THREE.Color(0x728eae) : this.previousBackground;
      scene.fog = this.enabled ? new THREE.Fog(0x728eae, 35, 150) : this.previousFog;
    };
    this.unsubscribe = events.on("settings:change", this.apply);
    this.apply({ name: "experimentalSkyExistence", value: getSettings().experimentalSkyExistence });
  },
  dispose() {
    this.unsubscribe?.();
    if (this.scene) {
      this.scene.background = this.previousBackground;
      this.scene.fog = this.previousFog;
    }
    this.scene = null;
  }
};
