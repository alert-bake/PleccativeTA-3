# Kenney 3D assets

Curated non-weapon vehicle and city-environment assets for PleccativeTA 3.

## Included packs

| Pack | Selected content | Official source | License |
|---|---|---|---|
| Car Kit | Sedan, sports hatchback, SUV, taxi, van | https://kenney.nl/assets/car-kit | CC0 1.0 |
| City Kit (Roads) | Road segments, intersections, crossing, traffic lights, signs, dumpster | https://kenney.nl/assets/city-kit-roads | CC0 1.0 |
| City Kit (Suburban) | Four building variants and two trees | https://kenney.nl/assets/city-kit-suburban | CC0 1.0 |
| City Kit (Commercial) | Commercial buildings, skyscrapers, six low-detail buildings | https://kenney.nl/assets/city-kit-commercial | CC0 1.0 |
| City Kit (Industrial) | Shipping containers, water tower, chimney | https://kenney.nl/assets/city-kit-industrial | CC0 1.0 |

Each pack's original Kenney `License.txt` is preserved as `LICENSE.txt`.
The original relative model/texture directory layout is retained so GLB
references such as `Textures/colormap.png` continue to resolve.

## Provenance

The official Kenney pack pages were checked for their contents and CC0 licences.
The Car Kit itch.io page's free download was also triggered. Individual GLB
files and their pack licence files were retrieved from the public mirror
repository below because the itch.io browser download was not exportable from
the browser session:

https://github.com/eturner58/game-assets

That mirror's `LICENSES.md` identifies its Kenney Game Assets collection as
CC0 1.0 and redistributable. The original Kenney pack licences are included
beside the files. This project includes only a curated subset, not the full
mirror library.

## Optimization

Original source files remain under `assets/third-party/kenney/`.
The GLB optimization workflow generates smaller delivery copies under
`assets/optimized/kenney/`. Runtime code should load those optimized copies
after Three.js Meshopt decoder support is configured.

The generated `manifest.json` records source pages, byte sizes, SHA-256 hashes,
mesh/material counts, and external texture dependencies for every imported GLB.
