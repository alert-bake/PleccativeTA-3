# GLB optimization pipeline

This pipeline targets **web download size**. It preserves every original asset and
creates validated delivery copies under `assets/optimized/`.

## Run locally

```bash
npm install --global @gltf-transform/cli
python tools/optimize_glb.py
```

Optional settings:

```bash
python tools/optimize_glb.py --texture-size 512
python tools/optimize_glb.py --texture-compress avif
python tools/optimize_glb.py --meshopt-level medium
```

## What the pipeline does

- Deduplicates repeated glTF data using glTF Transform's optimize pipeline.
- Uses Meshopt geometry compression with the selected compression level.
- Uses WebP by default because this pipeline prioritizes transmission size.
  AVIF can be tested as an alternative.
- Caps texture dimensions at 1024 pixels by default.
- Prunes unused data and applies the optimizer's lossless structural transforms.
- Validates every generated GLB before considering it for delivery.
- Keeps an optimized copy only when it is strictly smaller than its source.
- Writes `assets/optimized/compression-report.json` with per-file and total byte
  counts, percentage saved, settings, and validation status.

**Lossy mesh simplification is explicitly disabled.** The CLI's general-purpose
`optimize` command enables simplification by default; this project overrides
that default so models do not silently lose triangles. Deliberate simplification
requires a separate review and measured before/after comparison.

## GitHub Actions

The workflow runs when source GLBs or the optimizer changes, and can also be
started manually. It commits updated delivery copies and the report to
`assets/optimized/`, then uploads the same folder as a workflow artifact.
The workflow only watches `assets/third-party/` and its own tooling, so its
generated commit does not trigger another optimization run.

## Runtime compatibility

Meshopt-compressed assets require Three.js `GLTFLoader` configured with
`MeshoptDecoder`. WebP/AVIF texture support must be checked against the target
browser/device and the actual GLTF extensions in each output before shipping.
The game should load files from `assets/optimized/`, not the original source
folder, once runtime loading is implemented.

This pipeline measures raw GLB bytes. Actual transfer size may be smaller when
the hosting server applies HTTP compression, so deployment measurements should
compare real network transfer sizes as well.
