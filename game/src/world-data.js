// Starfall Vale's authored geography: one valley, three beacon roads, and
// enough named places that choosing a route feels like a decision.

export const WORLD = Object.freeze({ width: 4200, height: 3000, margin: 72 });
export const PLAYER_SPAWN = Object.freeze({ x: 690, y: 2245 });
export const VEHICLE_SPAWN = Object.freeze({ x: 835, y: 2325, angle: -0.35 });
export const LAKE = Object.freeze({ x: 2260, y: 1695, rx: 545, ry: 335 });

export const LANDMARKS = [
  { id: "emberwick", name: "Emberwick Village", shortName: "Emberwick", x: 650, y: 2260, kind: "village" },
  { id: "home-shrine", name: "Hearth Shrine", shortName: "Shrine", x: 790, y: 2115, kind: "shrine" },
  { id: "sunwheel", name: "Sunwheel Windmill", shortName: "Sunwheel", x: 1145, y: 1905, kind: "windmill" },
  { id: "pinewatch", name: "Pinewatch Tower", shortName: "Pinewatch", x: 1455, y: 1045, kind: "tower" },
  { id: "mirror-lake", name: "Mirror Lake", shortName: "Mirror Lake", x: 2260, y: 1695, kind: "lake" },
  { id: "lantern-coast", name: "Lantern Coast Lighthouse", shortName: "Lighthouse", x: 2925, y: 1435, kind: "lighthouse" },
  { id: "wheatmere", name: "Wheatmere Fields", shortName: "Wheatmere", x: 2075, y: 2475, kind: "fields" },
  { id: "old-vel", name: "Ruins of Old Vel", shortName: "Old Vel", x: 835, y: 650, kind: "ruins" },
  { id: "veil-falls", name: "Veil Falls", shortName: "Veil Falls", x: 3260, y: 735, kind: "waterfall" },
  { id: "skyroot", name: "Skyroot Summit", shortName: "Skyroot", x: 3565, y: 545, kind: "summit" },
  { id: "reedmarsh", name: "Reedmarsh", shortName: "Reedmarsh", x: 930, y: 2705, kind: "marsh" },
  { id: "market", name: "Emberwick Market", shortName: "Market", x: 540, y: 2395, kind: "market" },
];

export const ROADS = [
  {
    name: "Beacon Road",
    width: 54,
    points: [[650, 2260], [835, 2190], [1010, 2050], [1145, 1905], [1285, 1660], [1390, 1370], [1455, 1045], [1585, 1120], [1715, 1390], [1745, 1690]],
  },
  {
    name: "Lake Shore Road",
    width: 48,
    points: [[1745, 1690], [1810, 1960], [1960, 2190], [2075, 2475], [2350, 2520], [2640, 2320], [2820, 1990], [2925, 1435]],
  },
  {
    name: "Highland Stair",
    width: 46,
    points: [[2925, 1435], [3060, 1190], [3180, 930], [3260, 735], [3410, 640], [3565, 545]],
  },
  {
    name: "Village Lane",
    width: 44,
    points: [[540, 2395], [650, 2260], [790, 2115], [930, 1980], [1145, 1905]],
  },
  {
    name: "Old Vel Track",
    width: 40,
    points: [[1145, 1905], [1040, 1540], [930, 1120], [835, 650], [1120, 520], [1455, 1045]],
  },
  {
    name: "Marsh Boardwalk",
    width: 38,
    points: [[650, 2260], [760, 2500], [930, 2705], [1240, 2670], [1600, 2550], [2075, 2475]],
  },
  {
    name: "East Dock Road",
    width: 46,
    points: [[2795, 1765], [2925, 1435], [3060, 1190]],
  },
];

export const RIVER = [
  [1710, -40], [1665, 280], [1765, 590], [1685, 900], [1740, 1190],
  [1715, 1450], [1810, 1690], [1960, 1900], [2130, 2140], [2260, 2380],
  [2390, 2690], [2480, 3040],
];

export const BRIDGES = [
  { x: 1740, y: 1190, w: 210, h: 74, angle: -0.08, name: "Pinewatch Bridge" },
  { x: 2075, y: 2265, w: 190, h: 70, angle: 0.72, name: "Wheatmere Ford" },
  { x: 790, y: 2115, w: 150, h: 58, angle: 0.2, name: "Shrine Steps" },
];

export const ZONES = [
  { name: "Emberwick Meadow", x: 850, y: 2150, rx: 760, ry: 560, color: "#7fae56" },
  { name: "Pinewatch Forest", x: 1250, y: 1050, rx: 720, ry: 760, color: "#416f4a" },
  { name: "Wheatmere", x: 2120, y: 2490, rx: 720, ry: 430, color: "#c7a84f" },
  { name: "Reedmarsh", x: 1010, y: 2700, rx: 620, ry: 330, color: "#5d7d58" },
  { name: "Lantern Coast", x: 3030, y: 1510, rx: 620, ry: 700, color: "#a9a06d" },
  { name: "Skyroot Highlands", x: 3370, y: 760, rx: 900, ry: 760, color: "#7d8464" },
  { name: "Old Vel Heath", x: 850, y: 650, rx: 650, ry: 520, color: "#6f8757" },
];

export const BUILDINGS = [
  { x: 555, y: 2195, w: 150, h: 105, kind: "house", roof: "#9b4f3d", wall: "#e8d3a8", label: "Mira's cottage" },
  { x: 690, y: 2325, w: 170, h: 115, kind: "house", roof: "#75513d", wall: "#ead9b8", label: "Bram's workshop" },
  { x: 505, y: 2405, w: 205, h: 120, kind: "market", roof: "#b56a42", wall: "#f0d9a5", label: "Market hall" },
  { x: 820, y: 2240, w: 135, h: 100, kind: "house", roof: "#5f6f4e", wall: "#e4cf9f", label: "Noor's bakery" },
  { x: 790, y: 2115, w: 150, h: 125, kind: "shrine", roof: "#315d63", wall: "#e9e2c9", label: "Hearth Shrine" },
  { x: 1145, y: 1905, w: 150, h: 150, kind: "windmill", roof: "#8b5638", wall: "#ead6ab", label: "Sunwheel Windmill" },
  { x: 1455, y: 1045, w: 120, h: 150, kind: "tower", roof: "#4c5d68", wall: "#cbbfa3", label: "Pinewatch Tower" },
  { x: 2925, y: 1435, w: 145, h: 175, kind: "lighthouse", roof: "#a74336", wall: "#f2e7cf", label: "Lantern Lighthouse" },
  { x: 835, y: 650, w: 230, h: 150, kind: "ruins", roof: "#77705f", wall: "#b8ad94", label: "Ruins of Old Vel" },
  { x: 2075, y: 2475, w: 165, h: 110, kind: "barn", roof: "#8a4d35", wall: "#d9bd83", label: "Wheatmere barn" },
  { x: 1745, y: 1690, w: 150, h: 95, kind: "dock", roof: "#6b4a35", wall: "#d8bd8d", label: "West dock" },
  { x: 2795, y: 1765, w: 150, h: 95, kind: "dock", roof: "#6b4a35", wall: "#d8bd8d", label: "East dock" },
  { x: 3565, y: 545, w: 150, h: 130, kind: "summit", roof: "#596b72", wall: "#d8d2bd", label: "Skyroot Summit" },
];

export const BEACONS = [
  { id: "sunwheel", name: "Sunwheel Beacon", x: 1145, y: 1815, shardsNeeded: 3, color: "#ffcf6e" },
  { id: "lantern", name: "Lantern Beacon", x: 2925, y: 1335, shardsNeeded: 6, color: "#7fe7ff" },
  { id: "skyroot", name: "Skyroot Beacon", x: 3565, y: 455, shardsNeeded: 9, color: "#d9a7ff" },
];

export const STAR_SHARDS = [
  { id: "shard-meadow", x: 930, y: 2025, hint: "in the meadow grass" },
  { id: "shard-market", x: 430, y: 2525, hint: "behind the market stalls" },
  { id: "shard-marsh", x: 1085, y: 2785, hint: "among the reedmarsh lanterns" },
  { id: "shard-forest", x: 1190, y: 1245, hint: "under the oldest pine" },
  { id: "shard-ruins", x: 700, y: 545, hint: "inside Old Vel's broken arch" },
  { id: "shard-bridge", x: 1515, y: 1325, hint: "west of Pinewatch Bridge" },
  { id: "shard-lake", x: 2260, y: 1695, hint: "on Mirror Lake's tiny island" },
  { id: "shard-wheat", x: 2325, y: 2405, hint: "in the wheatmere scarecrow's hat" },
  { id: "shard-coast", x: 3135, y: 1665, hint: "on the lantern coast rocks" },
  { id: "shard-falls", x: 3165, y: 815, hint: "beside Veil Falls" },
  { id: "shard-highland", x: 3375, y: 1035, hint: "on the Highland Stair" },
  { id: "shard-summit", x: 3745, y: 650, hint: "east of Skyroot Summit" },
];

export const NPCS = [
  {
    id: "mira", name: "Mira", role: "Village elder", x: 625, y: 2225, homeX: 625, homeY: 2225,
    color: "#7b4a72", accent: "#ffd98a", wander: 72,
    lines: [
      "The starfall scattered twelve bright shards across Starfall Vale.",
      "Gather three, then wake the Sunwheel Beacon above the meadow.",
      "Six will open the Lantern Beacon. Nine will answer Skyroot. Then bring the light home to the Hearth Shrine.",
    ],
  },
  {
    id: "bram", name: "Bram", role: "Sail-cart keeper", x: 760, y: 2355, homeX: 760, homeY: 2355,
    color: "#315d63", accent: "#f4c46f", wander: 58,
    lines: [
      "That sail-cart is yours for the road. Press F beside it to climb in or out.",
      "She is quick on roads, brave on Mirror Lake, and only mildly offended by mud.",
    ],
  },
  {
    id: "noor", name: "Noor", role: "Baker", x: 555, y: 2470, homeX: 555, homeY: 2470,
    color: "#a6533f", accent: "#ffe2a8", wander: 66,
    lines: [
      "If the wisps dim your lantern, eat, rest, or find a healing spring.",
      "There is one by the shrine and another under Veil Falls.",
    ],
  },
  {
    id: "sella", name: "Sella", role: "Pinewatch ranger", x: 1515, y: 1125, homeX: 1515, homeY: 1125,
    color: "#3f6b4f", accent: "#cfe7a8", wander: 95,
    lines: [
      "Shadow wisps hate a lantern pulse. Press Space when they crowd you.",
      "The forest shard glints west of the tower, if you know where to look.",
    ],
  },
  {
    id: "tam", name: "Old Tam", role: "Lighthouse keeper", x: 2845, y: 1515, homeX: 2845, homeY: 1515,
    color: "#405a7a", accent: "#aee7ff", wander: 62,
    lines: [
      "Mirror Lake is calmest when your sail is up and your worries are down.",
      "Six shards, traveler. Then my lantern can remember the sky.",
    ],
  },
  {
    id: "pip", name: "Pip", role: "Shard hunter", x: 2180, y: 2385, homeX: 2180, homeY: 2385,
    color: "#b5792e", accent: "#fff0b3", wander: 110,
    lines: [
      "I found a shard in the scarecrow's hat. Well, I found the hat. The shard is still there.",
      "Race you to Skyroot? No? Sensible. It is very uphill.",
    ],
  },
];

export const SIGNS = [
  { x: 875, y: 2165, title: "Beacon Road", text: "Sunwheel Windmill north-east. Pinewatch beyond the river. Mirror Lake east." },
  { x: 1665, y: 1515, title: "West Dock", text: "Sail-carts may cross Mirror Lake. Step out only on shore." },
  { x: 3005, y: 1285, title: "Highland Stair", text: "Veil Falls and Skyroot Summit. Bring nine shards and a brave lantern." },
  { x: 1035, y: 1510, title: "Old Vel Track", text: "Ruins north-west. Wisps gather where the pines grow close." },
];

export const SPRINGS = [
  { x: 885, y: 2055, name: "Hearth Spring" },
  { x: 3185, y: 865, name: "Veil Spring" },
  { x: 1285, y: 930, name: "Pine Spring" },
];

export const ROUTE_NODES = {
  village: [650, 2260], shrine: [790, 2115], windmill: [1145, 1905],
  bridge: [1740, 1190], tower: [1455, 1045], westDock: [1745, 1690],
  lake: [2260, 1695], eastDock: [2795, 1765], lighthouse: [2925, 1435],
  falls: [3260, 735], summit: [3565, 545], wheat: [2075, 2475],
};

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

export function distanceToPolyline(x, y, points) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i += 1) {
    best = Math.min(best, distanceToSegment(x, y, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]));
  }
  return best;
}

export function ellipseValue(x, y, ellipse) {
  const dx = (x - ellipse.x) / ellipse.rx;
  const dy = (y - ellipse.y) / ellipse.ry;
  return dx * dx + dy * dy;
}

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function nearRoadOrWater(x, y, roadClearance = 58) {
  if (ellipseValue(x, y, LAKE) < 1.08) return true;
  if (distanceToPolyline(x, y, RIVER) < 72) return true;
  return ROADS.some((road) => distanceToPolyline(x, y, road.points) < roadClearance);
}

function nearBuildingOrLandmark(x, y, clearance = 105) {
  if (BUILDINGS.some((b) => Math.abs(x - b.x) < b.w / 2 + clearance && Math.abs(y - b.y) < b.h / 2 + clearance)) return true;
  return LANDMARKS.some((place) => Math.hypot(x - place.x, y - place.y) < clearance * 0.72);
}

function scatter(count, seed, place) {
  const random = seededRandom(seed);
  const items = [];
  let guard = 0;
  while (items.length < count && guard < count * 80) {
    guard += 1;
    const candidate = place(random, items.length);
    if (!candidate) continue;
    if (candidate.x < 90 || candidate.y < 90 || candidate.x > WORLD.width - 90 || candidate.y > WORLD.height - 90) continue;
    if (items.some((item) => Math.hypot(item.x - candidate.x, item.y - candidate.y) < (candidate.spacing ?? 54))) continue;
    items.push(candidate);
  }
  return items;
}

export const TREES = scatter(360, 20261224, (random) => {
  const forestBias = random();
  const x = forestBias < 0.46 ? 520 + random() * 1450 : 180 + random() * 3840;
  const y = forestBias < 0.46 ? 260 + random() * 1650 : 180 + random() * 2640;
  if (nearRoadOrWater(x, y, 78) || nearBuildingOrLandmark(x, y, 112)) return null;
  const highland = x > 2920 && y < 1250;
  return {
    x, y, scale: 0.58 + random() * 0.52, hue: random(),
    kind: highland || (x < 1900 && y < 1750) ? "pine" : random() < 0.72 ? "oak" : "pine",
    spacing: 66,
  };
});

export const ROCKS = scatter(118, 77123, (random) => {
  const highland = random() < 0.58;
  const x = highland ? 2780 + random() * 1240 : 180 + random() * 3840;
  const y = highland ? 180 + random() * 1250 : 180 + random() * 2640;
  if (nearRoadOrWater(x, y, 64) || nearBuildingOrLandmark(x, y, 92)) return null;
  return { x, y, scale: 0.48 + random() * 0.82, angle: random() * Math.PI, spacing: 84 };
});

export const FLOWERS = scatter(520, 4451, (random) => {
  const x = 140 + random() * 3920;
  const y = 140 + random() * 2720;
  if (ellipseValue(x, y, LAKE) < 1.02 || distanceToPolyline(x, y, RIVER) < 48) return null;
  return { x, y, color: ["#ffd166", "#ff8fab", "#f7f3d5", "#b8a7ff"][Math.floor(random() * 4)], scale: 0.7 + random(), spacing: 34 };
});

export const GRASS_TUFTS = scatter(760, 90210, (random) => {
  const x = 120 + random() * 3960;
  const y = 120 + random() * 2760;
  if (ellipseValue(x, y, LAKE) < 1.01 || distanceToPolyline(x, y, RIVER) < 42) return null;
  return { x, y, lean: random() * 2 - 1, scale: 0.7 + random() * 0.9, spacing: 30 };
});

export const LAMPS = [
  [650, 2260], [790, 2115], [930, 1980], [1145, 1905], [1390, 1370], [1455, 1045],
  [1745, 1690], [2075, 2475], [2795, 1765], [2925, 1435], [3180, 930], [3565, 545],
].map(([x, y], index) => ({ x: x + 72, y: y + 42, phase: index * 0.73 }));

export const THORN_PATCHES = [
  { x: 1045, y: 1320, r: 92 }, { x: 720, y: 760, r: 105 }, { x: 3310, y: 1120, r: 96 },
  { x: 1210, y: 2820, r: 88 }, { x: 2505, y: 2215, r: 82 },
];

export const WISP_HOMES = [
  { x: 1120, y: 1120 }, { x: 760, y: 760 }, { x: 1540, y: 760 },
  { x: 3310, y: 1050 }, { x: 3650, y: 760 }, { x: 980, y: 2630 },
];

export const ANIMAL_HOMES = [
  { kind: "sheep", x: 980, y: 2280 }, { kind: "sheep", x: 1060, y: 2380 },
  { kind: "sheep", x: 1950, y: 2320 }, { kind: "deer", x: 1320, y: 1510 },
  { kind: "deer", x: 2860, y: 2050 }, { kind: "fox", x: 1180, y: 1760 },
  { kind: "sheep", x: 2240, y: 2580 }, { kind: "deer", x: 3420, y: 1280 },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}
