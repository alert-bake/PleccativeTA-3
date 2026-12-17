# Starter District World Blockout

**Date:** 2026-12-17  
**Project:** Great Theft Automatic: Pleccative 3  
**Milestone:** M001 - Three.js Foundation Prototype  
**Status:** Implemented in source; runtime verification pending

## What changed

- Added `site/scripts/engine/maps/StarterDistrict.js` as a data-only map definition.
- Added `site/scripts/engine/modules/WorldMap.js` as the scene-construction module.
- Updated engine bootstrap to register `pleccative.world-map` instead of the original rotating platform scene.
- Increased the camera far plane for the larger blockout.

## Map contents

The compact district is a 100 by 100 unit greybox with a three-by-three road grid, sidewalks, 36 low-poly building descriptors, instanced building bodies, roof caps, streetlights and a central spawn marker. Building placement and appearance are data in the map definition, not hardcoded into the runtime.

## Architecture

The map definition is separate from its renderer module. The renderer consumes a map definition and constructs the scene. Building bodies use one InstancedMesh to reduce draw calls. The world is registered as an ordinary runtime module and can be replaced independently of renderer initialization.

## Remaining work

- Add an interactive camera/player controller.
- Add a map selection/loading contract if multiple maps become necessary.
- Run the browser build and inspect the scene visually.
- Verify landscape behavior and performance on actual target devices.
- Tune map scale and camera framing from observed results.

No browser/device test has been performed in this work session. Do not mark M001 complete.
