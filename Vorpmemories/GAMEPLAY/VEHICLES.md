# Vehicle Design Rules

**Status:** ACCEPTED  
**Scope:** Initial civilian vehicle assets

## Exterior-only vehicles

Initial cars do not have modeled interiors. The cabin is represented by a simple exterior shape and dark window surfaces. No seats, dashboard, steering wheel, cabin trim, or interior geometry are required.

## Visual direction

The first vehicle pass should be extremely simple and readable at gameplay distance. Prefer a few large shapes over decorative details. A basic body block, raised cabin, dark windows, and four visible wheels are sufficient for early prototypes.

Do not add mirrors, door handles, grilles, detailed lamps, or complex body contours until gameplay testing demonstrates that they are needed.

## Asset conventions

- Runtime delivery format: GLB by default.
- Keep the model origin and forward axis consistent across the vehicle library.
- Keep mesh and material counts low.
- Create LOD variants only when profiling shows they are needed.

## First prototype asset

pleccative_car_simple_001.glb is the current simple-car blockout. It replaces the earlier detailed sedan attempt, which was rejected for being visually overworked.

It is a technical placeholder, not final vehicle art.
