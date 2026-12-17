# Three.js Runtime Foundation Recap - 2026-12-17

## Implemented

- Added `RenderInitialization` with dynamic Three.js import, configurable renderer options, camera options, injectable renderer/scene/camera factories, resize observation and cleanup.
- Added `GameRuntime` with a single animation loop, bounded delta time, runtime events, settings integration, render pausing and disposal.
- Added `EventBus` for runtime/module communication.
- Added `ModuleRegistry` with unique IDs, dependency ordering, cycle/missing-dependency detection, lifecycle hooks and reverse-order cleanup.
- Added `PluginManager` with namespaced plugin IDs, semantic plugin versions and API major-version checks.
- Exposed `window.PleccativeRuntime`, `window.PleccativeModules` and `window.PleccativePlugins`.
- Added an opt-in example plugin at `site/scripts/engine/plugins/ExamplePlugin.js`. It is not loaded by default.
- Added built-in blockout scene, experimental sky/fog and FPS/renderer telemetry modules.
- Added a rotating blockout marker to make the active render loop visible.
- Added runtime telemetry for rendered FPS, update-loop FPS, draw calls, triangles, geometry count and texture count.
- Captured settings changes during asynchronous renderer startup and applied the current sky setting when its module initializes.
- Added explicit GPU resource cleanup for the blockout module and resilient reverse-order cleanup when one module's dispose hook fails.
- Connected the existing Kill Rendering setting to the scene render pass. Module updates, menu, settings and toasts remain active while rendering is paused.
- Kept the existing orientation gate: phones require landscape; tablet-sized layouts may use portrait or landscape.
- Updated M001 to IN PROGRESS. No completion criteria have been marked verified.

## Extension contract

Modules are registered before runtime initialization. Each module has a unique ID and optional dependencies, `initialize(context)`, `update(deltaSeconds, context)` and `dispose(context)` hooks.

Plugins provide an ID, version, API version and one or more namespaced modules. The current API is version 1.0.0. Plugins are trusted JavaScript executing with page permissions. This is not a sandbox, permission system, hot-reload system or safe downloadable-mod format.

## Important limitations

- The prototype scene is a technical blockout, not gameplay.
- The camera is currently fixed; an interactive camera/controller remains to be implemented.
- Experimental Sky Existence currently changes the scene background and fog; it is not a finished sky renderer.
- The example plugin is opt-in and not auto-loaded.
- CDN availability, browser WebGL behavior and target-device performance have not been tested in this session.
- The source has been reviewed through repository reads, but no browser execution or automated test run has been completed.
- M001 remains IN PROGRESS. Its acceptance checklist is intentionally untouched until actual browser/device verification.
