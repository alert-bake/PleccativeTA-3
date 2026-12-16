# GLB optimization pipeline

Run locally:

```bash
npm install --global @gltf-transform/cli
python tools/optimize_glb.py
```

The script scans `assets/third-party/**/*.glb`, writes smaller results to
`assets/optimized/`, and never overwrites source downloads. If an optimized
candidate is not smaller, it is discarded.

The GitHub Actions workflow runs on relevant asset/tool changes or manually
from the Actions tab. It uploads optimized files as a workflow artifact.

## What it optimizes

- Meshopt geometry compression for smaller transfer/storage size.
- WebP texture compression where supported.
- Texture dimensions capped at 1024 pixels.

This pipeline does not perform lossy triangle reduction. Meshopt compression
does not inherently reduce triangle count or draw calls. Any later mesh
simplification, material merging, or texture downsizing beyond this cap must be
reviewed visually and measured separately.

Runtime loading must support the required glTF extensions. Three.js GLTFLoader
supports EXT_meshopt_compression when configured with MeshoptDecoder. WebP
texture support depends on the target browser/device.

Original downloaded assets remain untouched for provenance and rollback.
