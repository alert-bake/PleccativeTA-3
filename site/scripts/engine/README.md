# Pleccative Runtime Architecture

The runtime is built from small ES modules. The menu does not own the renderer, and renderer failures do not prevent the menu from remaining usable.

## Layout

- `core/EventBus.js`: lightweight runtime event channel.
- `core/ModuleRegistry.js`: module registration, dependency ordering, lifecycle and reverse-order disposal.
- `core/GameRuntime.js`: frame loop, settings bridge, runtime lifecycle and render-pause behavior.
- `render/RenderInitialization.js`: Three.js WebGL renderer, scene, camera, resize handling and cleanup.
- `modules/`: built-in scene and feature modules.
- `bootstrap.js`: composition root. This is where built-ins are registered and startup occurs.

## Registering a module

A module is a plain JavaScript object with a unique `id`. Lifecycle methods are optional.

```js
export const ExampleModule = {
  id: "my-mod.example",
  dependencies: ["pleccative.blockout-scene"],

  initialize(context) {
    const { THREE, scene, events, toast } = context;
    // Create and attach this module's scene objects here.
    this.unsubscribe = events.on("runtime:frame", ({ deltaSeconds }) => {
      // Keep per-frame work small.
    });
  },

  update(deltaSeconds, context) {
    // Called once per runtime frame.
  },

  dispose(context) {
    this.unsubscribe?.();
    // Remove owned objects and dispose owned GPU resources.
  }
};
```

Register before `runtime.initialize()`:

```js
runtime.registerModule(ExampleModule);
```

Modules may declare dependencies. Dependencies initialize first; disposal runs in reverse initialization order. Missing dependencies, duplicate IDs and dependency cycles fail initialization with a useful error.

## Context API

The module context provides:

- `THREE`: the Three.js module namespace.
- `scene`, `camera`, `renderer`: shared rendering primitives.
- `events`: `on(type, callback)` and `emit(type, detail)`.
- `runtime`: the owning GameRuntime.
- `toast`: GameToastFramework instance when available.
- `getSettings()`: runtime render-pause state snapshot.

Runtime events include `runtime:ready`, `runtime:frame`, `runtime:error`, `module:initialized`, `module:disposed`, `settings:change`, and `render:pause-change`.

## Modding boundary

This is an extension API, not a security sandbox. JavaScript modules execute with the same browser permissions as the game page. Only load modules from sources you trust. A future mod package/manifest format and permission model should be designed before supporting third-party downloads or untrusted mods.

The first version intentionally does not promise hot reload, isolation, multiplayer compatibility or stable long-term API guarantees.

## Performance rules

- Modules should reuse geometry and materials.
- Avoid allocating objects inside `update()`.
- Dispose resources a module owns.
- Use shared assets and instancing for repeated objects.
- Keep renderer pixel ratio capped for mobile.
- `Kill Rendering` skips the scene render pass but keeps module updates and UI alive.
