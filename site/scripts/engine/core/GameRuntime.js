import { EventBus } from "./EventBus.js";
import { ModuleRegistry } from "./ModuleRegistry.js";
import { RenderInitialization } from "../render/RenderInitialization.js";

export class GameRuntime {
  constructor({ renderHost, toast = null, maxPixelRatio = 1.5 } = {}) {
    this.events = new EventBus();
    this.modules = new ModuleRegistry();
    this.rendering = new RenderInitialization({ host: renderHost, maxPixelRatio });
    this.toast = toast;
    this.running = false;
    this.renderPaused = false;
    this.frameHandle = 0;
    this.previousTime = 0;
    this.context = null;
    this._onSettings = (event) => this.#applySetting(event.detail);
  }

  registerModule(module) {
    this.modules.register(module);
    return this;
  }

  async initialize() {
    if (this.context) return this;
    this.rendering.initialize();
    const { scene, camera, renderer } = this.rendering;
    this.context = Object.freeze({
      THREE: await import("three"),
      scene,
      camera,
      renderer,
      events: this.events,
      runtime: this,
      toast: this.toast,
      getSettings: () => ({ renderPaused: this.renderPaused })
    });

    window.addEventListener("pleccative:setting-change", this._onSettings);
    try {
      await this.modules.initializeAll(this.context);
      this.events.emit("runtime:ready", { modules: this.modules.moduleIds });
      return this;
    } catch (error) {
      window.removeEventListener("pleccative:setting-change", this._onSettings);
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
    const deltaSeconds = Math.min((time - this.previousTime) / 1000, 0.1);
    this.previousTime = time;

    try {
      this.modules.updateAll(deltaSeconds, this.context);
      if (!this.renderPaused) this.rendering.render();
      this.events.emit("runtime:frame", { deltaSeconds, time });
    } catch (error) {
      this.stop();
      this.events.emit("runtime:error", { error });
      this.toast?.error?.(error.message || "The runtime encountered an error.", { title: "RUNTIME ERROR" });
      return;
    }

    this.frameHandle = requestAnimationFrame(this.#frame);
  };

  #applySetting({ name, value } = {}) {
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
