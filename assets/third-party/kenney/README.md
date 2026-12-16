# Kenney assets used by PleccativeTA 3

Curated vehicle and city environment GLB assets. These are prototype source assets,
not a declaration that every item is already integrated into gameplay.

## Included packs

| Pack | Selected contents | Licence |
|---|---|---|
| Car Kit | Sedan, sports hatchback, SUV, taxi, van, police car, ambulance, sports sedan | CC0 1.0 |
| City Kit - Roads | Straight road, crossroad, bend, intersection, curve, roundabout, crossing, roadside, traffic light, streetlight, stop sign, dumpster | CC0 1.0 |
| City Kit - Suburban | Four building variants and two trees | CC0 1.0 |
| City Kit - Commercial | Six low-detail building variants and two skyscrapers | CC0 1.0 |
| City Kit - Industrial | Three shipping containers, water tower, chimney | CC0 1.0 |

Each pack directory contains the original Kenney `LICENSE.txt` and the matching
`colormap.png` texture required by the GLB files.

## Provenance and redistribution

Official pack pages:
- https://kenney.nl/assets/car-kit
- https://kenney.nl/assets/city-kit-roads
- https://kenney.nl/assets/city-kit-suburban
- https://kenney.nl/assets/city-kit-commercial
- https://kenney.nl/assets/city-kit-industrial

The original per-pack licence files identify Kenney as creator/distributor and
state Creative Commons Zero (CC0 1.0), allowing personal, educational and
commercial use. Attribution is not required; recommended credit:
`Art by Kenney (kenney.nl) — CC0`.

For file retrieval, the selected GLB and texture files were obtained from the
public mirror https://github.com/eturner58/game-assets, which includes a
Kenney Game Assets All-in-1 v3.9.0 collection. Original Kenney licence files
are preserved here beside each selected pack. Only the listed files were copied,
not the full mirror library.

## Optimization

Original source assets live under `assets/third-party/kenney/`. The project's
optimization workflow creates smaller validated web-delivery copies under
`assets/optimized/`. Runtime loading should use those optimized copies after
Three.js Meshopt decoder support is configured.
