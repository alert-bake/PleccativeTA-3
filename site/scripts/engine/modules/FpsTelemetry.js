export const FpsTelemetry = {
  id: "pleccative.fps-telemetry",
  initialize({ events }) {
    this.elapsed = 0;
    this.frames = 0;
    this.unsubscribe = events.on("runtime:frame", ({ deltaSeconds }) => {
      this.elapsed += deltaSeconds;
      this.frames += 1;
      if (this.elapsed >= 0.5) {
        const fps = this.frames / this.elapsed;
        window.dispatchEvent(new CustomEvent("pleccative:fps", { detail: { fps } }));
        this.elapsed = 0;
        this.frames = 0;
      }
    });
  },
  dispose() {
    this.unsubscribe?.();
  }
};
