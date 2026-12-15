# Performance Budget and Optimization Policy

**Status:** ACCEPTED AS A PROJECT REQUIREMENT  
**Scope:** All runtime systems and assets

## Principle

PleccativeTA 3 is mobile-first. Optimization must influence architecture and asset production from the beginning. It is not a final polishing pass.

## Measurement before targets

Do not invent FPS, draw-call, triangle, memory, or loading-time targets without measurements. First build a repeatable baseline on representative target devices, then set budgets from observed performance and desired headroom.

## Required instrumentation

The development build should expose, where available:

- Frame time and rolling FPS.
- Draw calls and rendered triangle count.
- Active object / mesh counts.
- Texture dimensions and estimated GPU memory.
- Asset download and decode time.
- Scene load time.

## Runtime rules

- Reuse geometry and materials whenever possible.
- Use instancing for repeated copies of identical geometry/material combinations.
- Avoid allocations and garbage-producing work inside hot per-frame paths.
- Use level of detail and distance-based visibility for large scenes.
- Avoid unnecessary transparency, shadows, post-processing, and real-time lights.
- Dispose of geometries, materials, textures, and render targets when their ownership ends.
- Load assets on demand; do not preload the entire world.
- Profile bottlenecks before optimizing code blindly.

## Asset rules

- Prefer compact GLB assets for runtime delivery.
- Keep materials and mesh batches low where visual quality permits.
- No vehicle interiors in the initial vehicle scope.
- Use texture atlases or shared materials when they reduce state changes without creating oversized textures.
- Record model file size, triangle count, mesh count, and material count in asset metadata.

## Acceptance

A performance claim must include the device, scene, build, measurement method, and observed result. "Runs smoothly" is not a benchmark.