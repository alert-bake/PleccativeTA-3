# Vehicle Design Rules

**Status:** ACCEPTED  
**Scope:** Initial civilian vehicle assets

## Exterior-only vehicles

Initial cars do not have modeled interiors. The cabin is represented by exterior bodywork and window surfaces. No seats, dashboard, steering wheel, cabin trim, or interior geometry are required.

## Required visible parts

- Main exterior body.
- Separate windshield and side-window surfaces.
- Four wheels.
- Headlights and taillights.
- Exterior mirrors.
- Bumpers and basic exterior trim.

## Asset conventions

- Runtime delivery format: GLB by default.
- Keep the model origin and forward axis consistent across the vehicle library.
- Use named mesh/material groups where practical.
- Prefer low material counts and merged geometry batches.
- Create LOD variants when profiling shows they are needed.

## First prototype asset

pleccative_sedan_001.glb is the first rough low-poly exterior-only sedan blockout. It is a technical placeholder, not final vehicle art.

The first asset is intentionally simple and should be reviewed in the Model Lab before being treated as production-ready.