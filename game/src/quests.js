// The beacon quest: a clear chain through an otherwise open valley.

import { BEACONS, LANDMARKS, ROUTE_NODES, STAR_SHARDS } from "./world-data.js";

export const QUEST_STAGES = [
  "meet-mira",
  "gather-three",
  "light-sunwheel",
  "gather-six",
  "light-lantern",
  "gather-nine",
  "light-skyroot",
  "return-home",
  "complete",
];

export function shardCount(state) {
  return state.collectedShards.length;
}

export function beaconCount(state) {
  return state.litBeacons.length;
}

export function nearestUncollectedShard(state) {
  let best = null;
  let bestDistance = Infinity;
  for (const shard of STAR_SHARDS) {
    if (state.collectedShards.includes(shard.id)) continue;
    const dist = Math.hypot(shard.x - state.player.x, shard.y - state.player.y);
    if (dist < bestDistance) {
      best = shard;
      bestDistance = dist;
    }
  }
  return best;
}

function routeThrough(player, nodeNames, target) {
  const points = [{ x: player.x, y: player.y }];
  for (const name of nodeNames) {
    const [x, y] = ROUTE_NODES[name];
    if (Math.hypot(x - player.x, y - player.y) > 150) points.push({ x, y });
  }
  points.push({ x: target.x, y: target.y });
  return points;
}

export function currentObjective(state) {
  const shards = shardCount(state);
  const mira = { x: 625, y: 2225, label: "Mira" };
  const shrine = { x: 790, y: 2115, label: "Hearth Shrine" };
  const shard = nearestUncollectedShard(state);

  switch (state.stage) {
    case 0:
      return {
        title: "Meet Mira in Emberwick",
        detail: "Ask the village elder about the starfall.",
        target: mira,
        route: routeThrough(state.player, ["village"], mira),
      };
    case 1:
      return {
        title: `Gather star shards (${Math.min(shards, 3)}/3)`,
        detail: shard ? `Nearest glint: ${shard.hint}.` : "Return to Sunwheel Windmill.",
        target: shard ?? BEACONS[0],
        route: routeThrough(state.player, ["village"], shard ?? BEACONS[0]),
      };
    case 2:
      return {
        title: "Light the Sunwheel Beacon",
        detail: "Climb to the windmill and wake the first light.",
        target: BEACONS[0],
        route: routeThrough(state.player, ["village", "windmill"], BEACONS[0]),
      };
    case 3:
      return {
        title: `Gather star shards (${Math.min(shards, 6)}/6)`,
        detail: shard ? `Nearest glint: ${shard.hint}. The sail-cart can cross Mirror Lake.` : "Cross Mirror Lake to the lighthouse.",
        target: shard ?? BEACONS[1],
        route: routeThrough(state.player, ["windmill", "westDock", "lake", "eastDock"], shard ?? BEACONS[1]),
      };
    case 4:
      return {
        title: "Light the Lantern Beacon",
        detail: "Cross Mirror Lake and wake the lighthouse light.",
        target: BEACONS[1],
        route: routeThrough(state.player, ["westDock", "lake", "eastDock", "lighthouse"], BEACONS[1]),
      };
    case 5:
      return {
        title: `Gather star shards (${Math.min(shards, 9)}/9)`,
        detail: shard ? `Nearest glint: ${shard.hint}.` : "Climb the Highland Stair to Skyroot.",
        target: shard ?? BEACONS[2],
        route: routeThrough(state.player, ["lighthouse", "falls"], shard ?? BEACONS[2]),
      };
    case 6:
      return {
        title: "Light the Skyroot Beacon",
        detail: "Follow the Highland Stair past Veil Falls to the summit.",
        target: BEACONS[2],
        route: routeThrough(state.player, ["lighthouse", "falls", "summit"], BEACONS[2]),
      };
    case 7:
      return {
        title: "Bring the light home",
        detail: "Return to the Hearth Shrine in Emberwick.",
        target: shrine,
        route: routeThrough(state.player, ["falls", "lighthouse", "eastDock", "lake", "westDock", "windmill", "village"], shrine),
      };
    default:
      return {
        title: "Starfall Vale is lit",
        detail: "Every beacon answers the others across the valley.",
        target: shrine,
        route: routeThrough(state.player, ["village"], shrine),
      };
  }
}

export function refreshQuestStage(state) {
  const shards = shardCount(state);
  if (state.stage === 1 && shards >= 3) state.stage = 2;
  if (state.stage === 3 && shards >= 6) state.stage = 4;
  if (state.stage === 5 && shards >= 9) state.stage = 6;
  return state.stage;
}

export function beaconReadiness(state, beacon) {
  if (state.litBeacons.includes(beacon.id)) {
    return { ok: false, reason: `${beacon.name} is already shining.` };
  }
  const expectedStage = { sunwheel: 2, lantern: 4, skyroot: 6 }[beacon.id];
  if (state.stage < expectedStage) {
    const previous = BEACONS.find((item) => !state.litBeacons.includes(item.id));
    return { ok: false, reason: `The ${beacon.name} sleeps until ${previous?.name ?? "the earlier beacon"} is lit.` };
  }
  if (shardCount(state) < beacon.shardsNeeded) {
    return { ok: false, reason: `${beacon.name} needs ${beacon.shardsNeeded} star shards. You carry ${shardCount(state)}.` };
  }
  return { ok: true, reason: `${beacon.name} wakes in a ring of light.` };
}

export function lightBeacon(state, beacon) {
  const readiness = beaconReadiness(state, beacon);
  if (!readiness.ok) return readiness;
  state.litBeacons.push(beacon.id);
  state.respawn = { x: beacon.x, y: beacon.y + 95, label: beacon.name };
  state.stage = beacon.id === "sunwheel" ? 3 : beacon.id === "lantern" ? 5 : 7;
  refreshQuestStage(state);
  return readiness;
}

export function discoverNearbyLandmark(state) {
  for (const place of LANDMARKS) {
    if (state.discovered.includes(place.id)) continue;
    if (Math.hypot(place.x - state.player.x, place.y - state.player.y) < 215) {
      state.discovered.push(place.id);
      return place;
    }
  }
  return null;
}

export function formatElapsed(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function questSummary(state) {
  return `${shardCount(state)}/12 shards · ${beaconCount(state)}/3 beacons · ${formatElapsed(state.elapsed)}`;
}
