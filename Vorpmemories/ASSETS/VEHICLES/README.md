# Vehicle Assets

## pleccative_sedan_001

- **Status:** BLOCKOUT
- **Format:** GLB
- **Role:** First low-poly civilian sedan exterior
- **Interior:** None
- **Geometry:** 552 triangles
- **Material batches:** 7
- **File size:** 15,768 bytes
- **Textures:** None
- **Animation:** None
- **Forward axis:** +X
- **Up axis:** +Z

This is a procedural blockout intended to validate the vehicle scale, exterior-only rule, and GLB loading path. It has a tapered body, sloped cabin and windshields, separate side-window surfaces, wheels, lamps, mirrors, and exterior trim.

It is not final art and has not yet been reviewed in a live Three.js viewer. The generator is stored at tools/generate_sedan.py and requires Python plus trimesh and numpy.

The model uses +X as its forward direction and +Z as its up direction. Confirm the game's world-axis convention before integrating it into gameplay.