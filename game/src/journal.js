// Weather, the traveller's journal and achievements: the vale's slow systems.
// Weather cycles on its own clock and changes how the valley feels and plays;
// the journal records everywhere you have been, everyone you have met and
// every honour the road has given you.

import { LANDMARKS, NPCS, STAR_SHARDS } from "./world-data.js";

export const WEATHERS = {
  clear: {
    id: "clear",
    label: "Clear amber sky",
    icon: "☀",
    toast: "The sky clears over the vale.",
    seconds: 95,
  },
  motes: {
    id: "motes",
    label: "Rain of light motes",
    icon: "✦",
    toast: "Light motes drift down — your stamina mends faster.",
    seconds: 80,
  },
  mist: {
    id: "mist",
    label: "Vale mist",
    icon: "≋",
    toast: "Mist rolls in — shadow wisps lose your scent and slow down.",
    seconds: 85,
  },
};

// The vale's weather always turns in the same order, like a slow wheel.
export const WEATHER_CYCLE = ["clear", "motes", "clear", "mist"];

export function createWeather() {
  return { kind: "clear", cycleIndex: 0, timer: WEATHERS.clear.seconds, blend: 1 };
}

export function weatherLabel(state) {
  return WEATHERS[state.weather?.kind ?? "clear"];
}

// Advance the weather clock. Returns the new weather definition on the frame
// it changes, so the caller can announce it; otherwise null.
export function updateWeather(state, dt) {
  const weather = state.weather;
  weather.blend = Math.min(1, weather.blend + dt * 0.22);
  weather.timer -= dt;
  if (weather.timer > 0) return null;
  weather.cycleIndex = (weather.cycleIndex + 1) % WEATHER_CYCLE.length;
  weather.kind = WEATHER_CYCLE[weather.cycleIndex];
  weather.timer = WEATHERS[weather.kind].seconds;
  weather.blend = 0;
  return WEATHERS[weather.kind];
}

export const ACHIEVEMENTS = [
  {
    id: "first-light", icon: "◆", title: "First Light",
    detail: "Wake the Sunwheel Beacon.",
    earned: (state) => state.litBeacons.length >= 1,
  },
  {
    id: "three-lights", icon: "◆", title: "Three Lights Answer",
    detail: "Wake all three beacons.",
    earned: (state) => state.litBeacons.length >= 3,
  },
  {
    id: "shard-seeker", icon: "★", title: "Shard Seeker",
    detail: "Gather six fallen star shards.",
    earned: (state) => state.collectedShards.length >= 6,
  },
  {
    id: "star-collector", icon: "★", title: "Star Collector",
    detail: "Gather all twelve star shards.",
    earned: (state) => state.collectedShards.length >= 12,
  },
  {
    id: "cartographer", icon: "⌖", title: "Vale Cartographer",
    detail: "Discover eight landmarks.",
    earned: (state) => state.discovered.length >= 8,
  },
  {
    id: "wanderer", icon: "⌖", title: "Every Road Known",
    detail: "Discover all twelve landmarks.",
    earned: (state) => state.discovered.length >= LANDMARKS.length,
  },
  {
    id: "friend", icon: "♥", title: "Friend of the Vale",
    detail: "Hear out four villagers.",
    earned: (state) => state.talkedTo.length >= 4,
  },
  {
    id: "wispbane", icon: "✦", title: "Wispbane",
    detail: "Disperse five shadow wisps with your lantern.",
    earned: (state) => (state.stats?.wispsDispersed ?? 0) >= 5,
  },
  {
    id: "lake-sailor", icon: "▲", title: "Lake Sailor",
    detail: "Sail the cart across Mirror Lake.",
    earned: (state) => Boolean(state.stats?.sailedLake),
  },
  {
    id: "homecoming", icon: "⌂", title: "Bring the Light Home",
    detail: "Return the light to the Hearth Shrine.",
    earned: (state) => state.stage >= 8,
  },
];

// Unlock anything newly earned. Returns the achievements unlocked this call
// so the caller can celebrate them; already-held honours stay quiet.
export function checkAchievements(state) {
  const fresh = [];
  for (const achievement of ACHIEVEMENTS) {
    if (state.achievements.includes(achievement.id)) continue;
    if (!achievement.earned(state)) continue;
    state.achievements.push(achievement.id);
    fresh.push(achievement);
  }
  return fresh;
}

export function journalSummary(state) {
  return {
    landmarksFound: state.discovered.length,
    landmarksTotal: LANDMARKS.length,
    shardsFound: state.collectedShards.length,
    shardsTotal: STAR_SHARDS.length,
    villagersMet: state.talkedTo.length,
    villagersTotal: NPCS.length,
    honoursEarned: state.achievements.length,
    honoursTotal: ACHIEVEMENTS.length,
  };
}
