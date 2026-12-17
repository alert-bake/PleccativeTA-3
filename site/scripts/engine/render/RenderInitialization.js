import * as THREE from "three";

export class RenderInitialization {
  constructor({ host, maxPixelRatio = 1.5 } = {}) {
    if (!host) throw new Error("RenderInitialization needs a render host element.");
    this.host = host;
    this.maxPixelRatio = maxPixelRatio;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.resizeObserver = null;
  }

  initialize() {
    if (this.renderer) return this;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      depth: true,
      stencil: false,
      preserveDrawingBuffer: false
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.maxPixelRatio));
    renderer.setSize(this.host.clientWidth || window.innerWidth, this.host.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = false;
    renderer.domElement.className = "game-render-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
    camera.position.set(8, 7, 11);
    camera.lookAt(0, 0, 0);

    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.host.replaceChildren(renderer.domElement);
    this.resize();

    if ("ResizeObserver" in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.host);
    } else {
      window.addEventListener("resize", this._resizeFallback = () => this.resize(), { passive: true });
    }

    return this;
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, this.host.clientWidth || window.innerWidth);
    const height = Math.max(1, this.host.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.maxPixelRatio));
    this.renderer.setSize(width, height, false);
  }

  render() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this.resizeObserver?.disconnect();
    if (this._resizeFallback) window.removeEventListener("resize", this._resizeFallback);
    this.scene?.traverse((object) => {
      object.geometry?.dispose?.();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose?.();
    });
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
  }
}
