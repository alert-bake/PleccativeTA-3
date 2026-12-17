export const FpsTelemetry = {
  id: "pleccative.fps-telemetry",
  initialize({ events, renderer }) {
    this.elapsed = 0;
    this.frames = 0;
    this.renderedFrames = 0;
    this.renderer = renderer;
    this.unsubscribe = events.on("runtime:frame", ({ deltaSeconds, rendered }) => {
      this.elapsed += deltaSeconds;
      this.frames += 1;
      if (rendered) this.renderedFrames += 1;
      if (this.elapsed >= 0.5) {
        const runtimeFps = this.frames / this.elapsed;
        const fps = this.renderedFrames / this.elapsed;
        const info = this.renderer?.info;
        const stats = {
          fps,
          runtimeFps,
          drawCalls: info?.render?.calls ?? null,
          triangles: info?.render?.triangles ?? null,
          geometries: info?.memory?.geometries ?? null,
          textures: info?.memory?.textures ?? null
        };
        window.dispatchEvent(new CustomEvent("pleccative:fps", { detail: { fps, runtimeFps } }));
        window.dispatchEvent(new CustomEvent("pleccative:render-stats", { detail: stats }));
        events.emit("runtime:stats", stats);
        this.elapsed = 0;
        this.frames = 0;
        this.renderedFrames = 0;
      }
    });
  },
  dispose() {
    this.unsubscribe?.();
    this.renderer = null;
  }
};
