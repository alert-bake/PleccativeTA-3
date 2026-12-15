# Asset Archive

This directory records asset formats, conventions, and review status.

## Runtime format

Use GLB as the default runtime format for 3D models. It packages scene data and binary buffers into one file and is supported by Three.js through GLTFLoader.

## Asset lifecycle

1. Create or obtain an original asset.
2. Validate that it loads in the development Model Lab.
3. Record file size, triangle count, mesh count, material count, and texture dimensions.
4. Review scale, orientation, origin, and visible defects.
5. Optimize only with measured evidence and preserve a source copy where practical.
6. Mark the asset approved only after review.

## Status vocabulary

- BLOCKOUT: rough shape for testing.
- REVIEW: awaiting visual and technical review.
- APPROVED: allowed for runtime integration.
- DEPRECATED: retained for history but not for new use.

## First asset

See VEHICLES/README.md for the first exterior-only sedan blockout.