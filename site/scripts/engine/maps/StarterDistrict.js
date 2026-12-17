const blockCenters = [-15, 15];

const buildings = [];
for (const x of blockCenters) {
  for (const z of blockCenters) {
    for (const [ox, oz, height, width, depth, color] of [
      [-6.5, -6.5, 7, 6, 6, 0x777f87],
      [ 6.5, -6.5, 12, 6, 6, 0x9b8977],
      [-6.5,  6.5, 16, 6, 6, 0x657b83],
      [ 6.5,  6.5, 9, 6, 6, 0x8d8b79]
    ]) {
      buildings.push({
        x: x + ox, z: z + oz, width, depth, height, color
      });
    }
  }
}

export const StarterDistrict = Object.freeze({
  id: "starter-district",
  name: "Starter District",
  bounds: { width: 100, depth: 100 },
  ground: { color: 0x4d6650, thickness: 1 },
  roads: {
    color: 0x292f35,
    width: 9,
    lineColor: 0xb9aa72,
    centers: [-30, 0, 30]
  },
  sidewalks: { color: 0x92938b, width: 1.5 },
  buildings,
  streetlights: blockCenters.flatMap((x) =>
    blockCenters.map((z) => ({ x: x + 9, z: z - 9 }))
  ),
  spawn: { x: 0, y: 1.8, z: 0 }
});
