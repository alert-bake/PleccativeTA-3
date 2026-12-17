export class RenderInitialization {
  constructor({
    host,
    maxPixelRatio = 1.5,
    rendererOptions = {},
    cameraOptions = {},
    rendererFactory = null,
    sceneFactory = null,
    cameraFactory = null
  } = {}) {
    if (!host) throw new Error("RenderInitialization needs a render host element.");
    this.host = host;
    this.maxPixelRatio = maxPixelRatio;
    this.rendererOptions = {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      depth: true,
      stencil: false,
      preserveDrawingBuffer: false,
      ...rendererOptions
    };
    this.cameraOptions = {
      fov: 55,
      near: 0.1,
      far: 500,
      position: [8, 7, 11],
      lookAt: [0, 0, 0],
      ...cameraOptions
    };
    this.rendererFactory = rendererFactory;
    this.sceneFactory = sceneFactory;
    this.cameraFactory = cameraFactory;
    this.THREE = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.resizeObserver = null;
    this._resizeFallback = null;
  }

  async initialize() {
    if (this.renderer) return this;

    // Dynamic import keeps bootstrap alive long enough to report CDN/WebGL failures.
    const THREE = await import("three");
    this.THREE = THREE;

    const renderer = this.rendererFactory
      ? await this.rendererFactory(THREE, this.host, { ...this.rendererOptions })
      : new THREE.WebGLRenderer(this.rendererOptions);

    if (!renderer?.domElement || typeof renderer.render !== "function") {
      throw new Error("The configured renderer factory did not return a compatible renderer.");
    }

    const scene = this.sceneFactory
      ? await this.sceneFactory(THREE)
      : new THREE.Scene();

    const camera = this.cameraFactory
      ? await this.cameraFactory(THREE, this.host)
      : new THREE.PerspectiveCamera(
          this.cameraOptions.fov,
          1,
          this.cameraOptions.near,
          this.cameraOptions.far
        );

    if (!scene || !camera) {
      renderer.dispose?.();
      throw new Error("Render factories must return both a scene and a camera.");
    }

    renderer.setPixelRatio?.(this.#pixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    if (renderer.shadowMap) renderer.shadowMap.enabled = false;
    renderer.domElement.className = "game-render-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");

    if (camera.position?.set && this.cameraOptions.position) {
      camera.position.set(...this.cameraOptions.position);
    }
    if (camera.lookAt && this.cameraOptions.lookAt) {
      camera.lookAt(...this.cameraOptions.lookAt);
    }

    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.host.replaceChildren(renderer.domElement);
    this.resize();

    if ("ResizeObserver" in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.host);
    } else {
      this._resizeFallback = () => this.resize();
      window.addEventListener("resize", this._resizeFallback, { passive: true });
    }

    return this;
  }

  #pixelRatio() {
    return Math.min(window.devicePixelRatio || 1, this.maxPixelRatio);
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, this.host.clientWidth || window.innerWidth);
    const height = Math.max(1, this.host.clientHeight || window.innerHeight);
    if ("aspect" in this.camera) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix?.();
    }
    this.renderer.setPixelRatio?.(this.#pixelRatio());
    this.renderer.setSize?.(width, height, false);
  }

  render() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this.resizeObserver?.disconnect();
    if (this._resizeFallback) window.removeEventListener("resize", this._resizeFallback);
    this.scene?.traverse?.((object) => {
      object.geometry?.dispose?.();
      const materials = Array.isArray(object.material)
        ? object.material
        : object.material ? [object.material] : [];
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value?.isTexture) value.dispose();
        }
        material.dispose?.();
      }
    });
    this.renderer?.dispose?.();
    this.renderer?.domElement?.remove();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.THREE = null;
  }
}
