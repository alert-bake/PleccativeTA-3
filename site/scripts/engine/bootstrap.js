import { GameRuntime } from "./core/GameRuntime.js";
import { WorldMap } from "./modules/WorldMap.js";
import { ExperimentalSky } from "./modules/ExperimentalSky.js";
import { FpsTelemetry } from "./modules/FpsTelemetry.js";
import { DebugBirdPlayerController } from "./modules/DebugBirdPlayerController.js";
import { gameToasts } from "../game-toast.js";

const runtime = new GameRuntime({
  renderHost: document.querySelector("#render-host"),
  toast: gameToasts,
  maxPixelRatio: 1.5,
  cameraOptions: { far: 300 }
});

runtime
  .registerModule(WorldMap)
  .registerModule(DebugBirdPlayerController)
  .registerModule(ExperimentalSky)
  .registerModule(FpsTelemetry);

window.PleccativeRuntime = runtime;
window.PleccativeModules = Object.freeze({
  register: (module) => runtime.registerModule(module),
  list: () => [...runtime.modules.moduleIds]
});
window.PleccativePlugins = Object.freeze({
  apiVersion: "1.0.0",
  register: (plugin) => runtime.registerPlugin(plugin),
  list: () => [...runtime.plugins.manifests]
});

try {
  await runtime.initialize();
  runtime.start();
} catch (error) {
  console.error("Pleccative renderer initialization failed:", error);
  gameToasts.error(error.message || "Could not initialize the 3D renderer.", {
    title: "RENDER INITIALIZATION FAILED",
    duration: 0
  });
}
