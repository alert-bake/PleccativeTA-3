const blockCenters = [-30, 0, 30];

const buildings = [];
for (const x of blockCenters) {
  for (const z of blockCenters) {
    for (const [ox, oz, height, width, depth, color] of [
      [-7, -7, 7, 8, 8, 0x777f87],
      [ 7, -7, 12, 9, 8, 0x9b8977],
      [-7,  7, 16, 8, 9, 0x657b83],
      [ 7,  7, 9, 9, 9, 0x8d8b79]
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
    blockCenters.map((z) => ({ x: x + 14, z: z - 14 }))
  ),
  spawn: { x: 0, y: 1.8, z: 0 }
});
