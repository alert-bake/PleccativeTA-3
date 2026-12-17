import { EventBus } from "./EventBus.js";
import { ModuleRegistry } from "./ModuleRegistry.js";
import { PluginManager } from "./PluginManager.js";
import { RenderInitialization } from "../render/RenderInitialization.js";

export class GameRuntime {
  constructor({
    renderHost,
    toast = null,
    maxPixelRatio = 1.5,
    rendererOptions,
    cameraOptions,
    rendererFactory,
    sceneFactory,
    cameraFactory,
    maxDeltaSeconds = 0.1
  } = {}) {
    this.events = new EventBus();
    this.modules = new ModuleRegistry();
    this.plugins = new PluginManager(this.modules);
    this.rendering = new RenderInitialization({
      host: renderHost,
      maxPixelRatio,
      rendererOptions,
      cameraOptions,
      rendererFactory,
      sceneFactory,
      cameraFactory
    });
    this.toast = toast;
    this.maxDeltaSeconds = maxDeltaSeconds;
    this.running = false;
    this.renderPaused = false;
    this.settings = {
      experimentalSkyExistence: false,
      killRendering: false,
      showFps: false
    };
    this.frameHandle = 0;
    this.previousTime = 0;
    this.context = null;
    this._onSettings = (event) => this.#applySetting(event.detail);
    window.addEventListener("pleccative:setting-change", this._onSettings);
  }

  registerModule(module) {
    this.modules.register(module);
    return this;
  }

  registerPlugin(plugin) {
    this.plugins.register(plugin);
    return this;
  }

  async initialize() {
    if (this.context) return this;
    window.addEventListener("pleccative:setting-change", this._onSettings);
    try {
      await this.rendering.initialize();
      const { scene, camera, renderer, THREE } = this.rendering;
      this.context = Object.freeze({
        THREE,
        scene,
        camera,
        renderer,
        events: this.events,
        runtime: this,
        toast: this.toast,
        getSettings: () => Object.freeze({ ...this.settings, renderPaused: this.renderPaused })
      });

      this.plugins.lock();
      await this.modules.initializeAll(this.context);
      this.events.emit("runtime:ready", {
        modules: this.modules.moduleIds,
        plugins: this.plugins.pluginIds
      });
      return this;
    } catch (error) {
      window.removeEventListener("pleccative:setting-change", this._onSettings);
      if (this.context) await this.modules.disposeAll(this.context);
      this.rendering.dispose();
      this.context = null;
      throw error;
    }
  }

  start() {
    if (this.running) return;
    if (!this.context) throw new Error("Initialize GameRuntime before starting it.");
    this.running = true;
    this.previousTime = performance.now();
    this.frameHandle = requestAnimationFrame(this.#frame);
  }

  #frame = (time) => {
    if (!this.running) return;
    const deltaSeconds = Math.min(
      Math.max(0, (time - this.previousTime) / 1000),
      this.maxDeltaSeconds
    );
    this.previousTime = time;

    try {
      this.modules.updateAll(deltaSeconds, this.context);
      const rendered = !this.renderPaused;
      if (rendered) this.rendering.render();
      this.events.emit("runtime:frame", { deltaSeconds, time, rendered });
    } catch (error) {
      this.stop();
      this.events.emit("runtime:error", { error });
      this.toast?.error?.(error.message || "The runtime encountered an error.", {
        title: "RUNTIME ERROR",
        duration: 0
      });
      return;
    }

    this.frameHandle = requestAnimationFrame(this.#frame);
  };

  #applySetting({ name, value } = {}) {
    if (Object.hasOwn(this.settings, name)) this.settings[name] = value;
    if (name === "killRendering") {
      this.renderPaused = Boolean(value);
      this.events.emit("render:pause-change", { paused: this.renderPaused });
    }
    this.events.emit("settings:change", { name, value });
  }

  stop() {
    this.running = false;
    if (this.frameHandle) cancelAnimationFrame(this.frameHandle);
    this.frameHandle = 0;
  }

  async dispose() {
    this.stop();
    window.removeEventListener("pleccative:setting-change", this._onSettings);
    if (this.context) await this.modules.disposeAll(this.context);
    this.rendering.dispose();
    this.events.clear();
    this.context = null;
  }
}
