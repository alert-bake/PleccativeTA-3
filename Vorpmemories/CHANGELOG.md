# Vorpmemories Changelog

A chronological record of meaningful changes to the planning archive.

## 2026-12-17

- Added the first browser-facing main menu with Play and Settings controls.
- Added the reusable GameToastFramework with info, success, warning, and error variants, configurable duration, and dismissal.
- Added Graphics and Debug settings tabs with Experimental Sky Existence, Kill Rendering, and Show FPS controls.
- Added the first modular Three.js runtime: RenderInitialization, GameRuntime, EventBus, ModuleRegistry and dependency-ordered built-in modules.
- Added a versioned, namespaced trusted-plugin API and an opt-in example plugin; this is not a sandbox or downloadable-mod security system.
- Made Three.js loading dynamic so CDN/WebGL failures can be reported through GameToastFramework.
- Connected Kill Rendering to the render pass while keeping runtime updates and the interface active.
- Added measured render FPS, runtime tick FPS, draw-call, triangle, geometry and texture telemetry.
- Added a rotating blockout marker as a visible render-loop proof.
- Updated the Experimental Sky setting copy to reflect the now-existing prototype scene.
- Updated M001 to IN PROGRESS and aligned its orientation requirements: phones landscape-only, tablets may use portrait or landscape.
- Added renderer architecture and plugin API documentation.
- Captured setting changes during asynchronous renderer startup and applied the initial sky setting during module initialization.
- Hardened module/plugin dependency validation and reverse-order cleanup; blockout-owned GPU resources are explicitly disposed.
- Added the data-driven Starter District greybox map, with roads, sidewalks, instanced building bodies, roof caps, streetlights and a spawn marker.
- Replaced the rotating platform scene in bootstrap with the modular world-map module; browser/device execution remains unverified.

## 2026-12-16

- Created the initial Vorpmemories documentation structure.
- Added archive rules, status vocabulary, and section guides.
- Added the DECISIONS archive and decision-record template.
- Added M001 landscape-first and mobile performance requirements.
- Added M002 proposal for a separate GLB/glTF Model Lab.
- Recorded exterior-only initial vehicle rules.
- Added asset archive conventions and the first sedan blockout specification.
- Added the project-wide performance budget and profiling policy.
- Added a reproducible procedural sedan generator under tools/.
- Generated and validated an initial sedan GLB attempt: 552 triangles, seven material batches, 15,768 bytes. This was superseded by the simpler 224-triangle blockout documented in ASSETS/VEHICLES/README.md.
- No playable gameplay systems were implemented.
