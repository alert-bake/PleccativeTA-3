# Pleccative Runtime Architecture

The runtime is a modular Three.js application. The menu and notification layer remain usable when WebGL initialization fails or scene rendering is paused.

## Structure

- `core/EventBus.js`: small typed-by-convention event channel.
- `core/ModuleRegistry.js`: module identity, dependency ordering and lifecycle.
- `core/PluginManager.js`: namespaced plugin manifests and API-version validation.
- `core/GameRuntime.js`: frame loop, settings bridge, lifecycle and render-pause behavior.
- `render/RenderInitialization.js`: configurable Three.js renderer, scene, camera, resizing and GPU cleanup.
- `maps/StarterDistrict.js`: data-only definition for the first compact city blockout.
- `modules/WorldMap.js`: builds the active map from its definition, using instancing for building bodies.
- `modules/`: built-in scene and feature modules.
- `bootstrap.js`: composition root; registers built-ins and exposes the extension entry points.

## RenderInitialization

`RenderInitialization` accepts:

- `host`: required canvas host element.
- `maxPixelRatio`: device pixel ratio cap (default 1.5).
- `rendererOptions`: options passed to `THREE.WebGLRenderer`.
- `cameraOptions`: `fov`, `near`, `far`, `position`, and `lookAt`.
- `rendererFactory`, `sceneFactory`, `cameraFactory`: optional async factories for replacing the defaults.

Three.js is dynamically imported during initialization. A missing CDN connection or WebGL failure can therefore be caught by bootstrap and reported through GameToastFramework rather than silently killing the page module graph.

## Module contract

A module is a plain object with a unique ID. Lifecycle methods are optional.

```js
export const ExampleModule = {
  id: "author.example-module",
  dependencies: ["pleccative.world-map"],

  initialize(context) {
    const { THREE, scene, events, toast } = context;
    this.unsubscribe = events.on("runtime:frame", ({ deltaSeconds }) => {
      // Keep per-frame work small and avoid temporary allocations.
    });
  },

  update(deltaSeconds, context) {
    // Called once per active runtime frame.
  },

  dispose(context) {
    this.unsubscribe?.();
    // Remove owned objects and dispose resources owned by this module.
  }
};
```

Dependencies initialize first. Modules dispose in reverse initialization order. Missing dependencies, duplicate IDs, invalid hooks and dependency cycles fail initialization with a useful error. A module that begins initialization is included in rollback disposal if its initializer fails.

## Plugin contract

The initial extension API version is `1.0.0`. Plugins are trusted JavaScript modules, not sandboxed packages. A plugin manifest looks like this:

```js
const ExamplePlugin = {
  id: "author.example-pack",
  version: "1.0.0",
  apiVersion: "1",
  modules: [{
    id: "author.example-pack.marker",
    dependencies: ["pleccative.world-map"],
    initialize({ THREE, scene }) {
      const geometry = new THREE.SphereGeometry(0.35, 12, 8);
      const material = new THREE.MeshStandardMaterial({ color: 0xffcc66 });
      this.marker = new THREE.Mesh(geometry, material);
      scene.add(this.marker);
    },
    dispose({ scene }) {
      if (!this.marker) return;
      scene.remove(this.marker);
      this.marker.geometry.dispose();
      this.marker.material.dispose();
      this.marker = null;
    }
  }]
};

window.PleccativePlugins.register(ExamplePlugin);
```

Register plugins before `runtime.initialize()`. `plugins/ExamplePlugin.js` is an opt-in working example. To enable it, import `ExamplePlugin` in `bootstrap.js` and call `runtime.registerPlugin(ExamplePlugin)` before the initialization call. It is deliberately not enabled by default. The public surface is:

- `window.PleccativePlugins.apiVersion`
- `window.PleccativePlugins.register(manifest)`
- `window.PleccativePlugins.list()`
- `window.PleccativeRuntime`
- `window.PleccativeModules.register(module)` for trusted first-party modules

Plugin IDs must be namespaced (for example `author.example-pack`), and each module ID must begin with its plugin ID plus a dot. The manager rejects duplicate IDs and incompatible API major versions.

This API does not provide sandboxing, permissions, hot reload, dependency downloading or compatibility guarantees across future major versions. Do not load mods from untrusted sources. A downloadable mod format needs a separate manifest, permission model, signature/trust policy and compatibility rules before it is safe to support.

## Runtime context

Modules receive a frozen context containing:

- `THREE`: Three.js namespace.
- `scene`, `camera`, `renderer`: shared rendering primitives.
- `events`: `on(type, callback)` and `emit(type, detail)`.
- `runtime`: owning GameRuntime.
- `toast`: GameToastFramework instance when available.
- `getSettings()`: a frozen snapshot of runtime render-pause state.

Runtime events include `runtime:ready`, `runtime:frame`, `runtime:stats`, `runtime:error`, `module:initialized`, `module:disposed`, `module:dispose-error`, `settings:change`, and `render:pause-change`. The browser also receives `pleccative:fps` and `pleccative:render-stats` events with measured FPS, draw calls, triangles, geometry count and texture count when supported by the renderer.

## Performance and ownership rules

- Reuse geometry and materials; use instancing for repeated objects.
- Avoid allocations inside `update()`.
- Dispose resources a module owns in its own `dispose()` hook.
- The renderer performs a final scene traversal cleanup during shutdown.
- Keep renderer pixel ratio capped for mobile.
- `Kill Rendering` skips the scene render pass but leaves module updates, settings, notifications and UI active.
- The FPS module reports measured runtime FPS. It does not fabricate a value before frames have been measured.


## Starter District map

The first world definition lives in `maps/StarterDistrict.js`. It contains map bounds, ground and road settings, road-center coordinates, building descriptors, streetlight positions and a spawn coordinate. The renderer module in `modules/WorldMap.js` turns that data into Three.js objects. Building bodies are batched into an `InstancedMesh`; map content is not hardcoded into the renderer or runtime.

This is a compact greybox test district, not a finished open world. It exists to establish scale, scene composition and a place for the camera/controller work. Replace the map definition or add another definition without rewriting the runtime. Browser rendering and mobile performance still need actual verification.
