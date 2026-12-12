/* Vial & Hearth v1.0.0 — Self-Contained Classic Browser Bundle (file:// compatible) */
(function () {
  'use strict';

  /* --- js/data.js --- */
// Vial & Hearth — Cozy Candlelit Apothecary Game Data (v1.0 Demo)
const INGREDIENTS = [
  { id: 'ember_root', name: 'Ember Root', key: '1', cost: 2, color: '#e86a38', glow: '#ff9c63', aroma: 'warm spice', note: 'Warm, spiced crimson tuber' },
  { id: 'moonleaf', name: 'Moonleaf', key: '2', cost: 2, color: '#4fd1a5', glow: '#8ef5cf', aroma: 'cool mint', note: 'Cool dew-soaked herb' },
  { id: 'starbloom', name: 'Starbloom', key: '3', cost: 3, color: '#b77cf5', glow: '#dbb5ff', aroma: 'bright floral', note: 'Luminous twilight petal' },
  { id: 'frost_salt', name: 'Frost Salt', key: '4', cost: 2, color: '#64c2ec', glow: '#a9e4ff', aroma: 'crisp sea brine', note: 'Crisp sea-ice crystal' },
  { id: 'honey_sap', name: 'Honey Sap', key: '5', cost: 2, color: '#f0b849', glow: '#ffe08a', aroma: 'sweet amber', note: 'Golden birch resin' },
  { id: 'night_ink', name: 'Night Ink', key: '6', cost: 3, color: '#6b75c9', glow: '#a4aef7', aroma: 'velvet smoke', note: 'Velvet shadow extract' },
];
const INGREDIENT_MAP = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));
const RECIPES = [
  {
    id: 'hearth_tonic',
    name: 'Hearth Tonic',
    ingredients: ['ember_root', 'honey_sap'],
    heat: 'simmer',
    price: 12,
    color: '#f2873d',
    tag: 'Warming',
    hints: [
      'Boots froze on the pier — something warming and sweet, simmered.',
      'A gentle Hearth Tonic to chase off the harbor chill, please.',
    ],
  },
  {
    id: 'harbor_salve',
    name: 'Harbor Salve',
    ingredients: ['frost_salt', 'moonleaf'],
    heat: 'simmer',
    price: 12,
    color: '#57d4c6',
    tag: 'Soothing',
    hints: [
      'Rope burn from hauling nets — got a cool, salty Harbor Salve?',
      'Something crisp and cool for blistered hands, softly simmered.',
    ],
  },
  {
    id: 'lantern_draught',
    name: 'Lantern Draught',
    ingredients: ['ember_root', 'starbloom'],
    heat: 'boil',
    price: 16,
    color: '#f7a156',
    tag: 'Night Sight',
    hints: [
      'Night watch starts at dusk — high-boil a bright Lantern Draught!',
      'Sharp eyes in the fog: warm root & twilight bloom on High Boil.',
    ],
  },
  {
    id: 'quiet_slumber',
    name: 'Quiet Slumber',
    ingredients: ['moonleaf', 'night_ink'],
    heat: 'simmer',
    price: 15,
    color: '#6b85d6',
    tag: 'Restful',
    hints: [
      'Not a wink of sleep since Tuesday. A Quiet Slumber, softly simmered.',
      'Cool herb and midnight shadow extract so I can finally rest.',
    ],
  },
  {
    id: 'golden_voice',
    name: 'Golden Voice',
    ingredients: ['honey_sap', 'moonleaf'],
    heat: 'simmer',
    price: 13,
    color: '#d9d35b',
    tag: 'Throat',
    hints: [
      'Fish auction starts soon and my throat is rough — Golden Voice!',
      'Sweet birch sap and cool leaf, simmered smooth for the choir.',
    ],
  },
  {
    id: 'cinder_spark',
    name: 'Cinder Spark',
    ingredients: ['ember_root', 'frost_salt'],
    heat: 'boil',
    price: 15,
    color: '#e85d75',
    tag: 'Focus',
    hints: [
      'Double shift at the forge — high-boil a sharp Cinder Spark!',
      'Fire root and sea-ice salt at High Boil — snap my mind awake!',
    ],
  },
];
const RECIPE_MAP = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
const VILLAGERS = [
  { id: 'maren', name: 'Maren', role: 'Dockworker', cloak: '#2c5373', trim: '#7eb2d4', hair: '#d9934c', skin: '#e8be96', hat: 'beanie' },
  { id: 'tomas', name: 'Tomas', role: 'Bell Watch', cloak: '#6d3948', trim: '#d69c65', hair: '#3d2c28', skin: '#c98e6b', hat: 'hood' },
  { id: 'sable', name: 'Sable', role: 'Courier', cloak: '#28594c', trim: '#8ad4b8', hair: '#252030', skin: '#f0cbb0', hat: 'cap' },
  { id: 'edda', name: 'Edda', role: 'Chandler', cloak: '#7a522e', trim: '#f2ca77', hair: '#dedae3', skin: '#e5b794', hat: 'kerchief' },
];
const UPGRADES = [
  {
    id: 'copper_bellows',
    name: 'Copper Bellows',
    cost: 28,
    desc: 'Decants 35% faster and adds +3g craft bonus on every High Boil elixir.',
  },
  {
    id: 'brass_scales',
    name: 'Brass Scales',
    cost: 34,
    desc: 'Precision measures raise every satisfied order payout by +25%.',
  },
  {
    id: 'lantern_oil',
    name: 'Amber Lantern Oil',
    cost: 24,
    desc: 'Warmer hearth light slows customer impatience by 30%.',
  },
  {
    id: 'window_box',
    name: 'Herb Window Box',
    cost: 30,
    desc: 'Harvests +2 free stock of all 4 common herbs each morning.',
  },
];
const DAYS = [
  {
    day: 1,
    title: 'Harbor Mist',
    weather: 'mist',
    rent: 22,
    durationSec: 78,
    maxQueue: 2,
    spawnInterval: 10.5,
    unlockedCount: 4,
    patienceSec: 36,
    storyNote: 'Cold mist rolls off the quay. Warm the hearth and build trust with the dockside regulars.',
    vip: { villagerId: 'maren', recipeId: 'lantern_draught', line: 'Pier watch needs a boiled Lantern Draught — 2x coin if brisk!' },
  },
  {
    day: 2,
    title: 'Market Bells',
    weather: 'clear',
    rent: 36,
    durationSec: 82,
    maxQueue: 3,
    spawnInterval: 9.2,
    unlockedCount: 6,
    patienceSec: 33,
    storyNote: 'Auction morning! Choir singers and forge hands crowd the lane looking for Golden Voice and Cinder Spark.',
    vip: { villagerId: 'edda', recipeId: 'golden_voice', line: 'Guild choir starts soon — simmer Golden Voice for 2x coin!' },
  },
];
function recipeKey(ingredientIds, heat) {
  return [...ingredientIds].sort().join('+') + '@' + heat;
}
const RECIPE_BY_KEY = Object.fromEntries(
  RECIPES.map((r) => [recipeKey(r.ingredients, r.heat), r])
);


  /* --- js/engine.js --- */
// Vial & Hearth — Deterministic Game Engine v1.0 (VIP orders, aroma preview, guided Day 1, save/load)
const SAVE_KEY = 'vial_and_hearth_demo_save_v2';
function createInitialState() {
  const stock = {};
  for (const ing of INGREDIENTS) {
    stock[ing.id] = 6;
  }
  return {
    phase: 'title', // 'title' | 'day' | 'evening' | 'gameover' | 'demo_complete'
    mode: 'campaign',
    day: 1,
    gold: 18,
    totalEarned: 0,
    totalServed: 0,
    totalMissed: 0,
    vipServed: 0,
    streak: 0,
    bestStreak: 0,
    dayTimeLeft: DAYS[0].durationSec,
    spawnTimer: 1.5,
    vipSpawnedThisDay: false,
    cauldron: [],
    heat: 'simmer',
    brewProgress: 0,
    decanting: false,
    readyPotion: null,
    customers: [],
    nextCustomerUid: 1,
    stock,
    upgrades: {},
    discovered: ['hearth_tonic', 'harbor_salve'],
    dayStats: { earned: 0, served: 0, missed: 0, tips: 0, rentPaid: 0, vipServed: 0 },
    lastEvent: 'Kindle the hearth and brew your first tonic.',
  };
}
function getDayConfig(dayNumber) {
  const safeDay = Math.max(1, dayNumber);
  return DAYS[Math.min(safeDay, DAYS.length) - 1];
}
function startNewRun() {
  const s = createInitialState();
  startDay(s, 1);
  return s;
}
function startDay(state, dayNum) {
  const cfg = getDayConfig(dayNum, state.mode);
  state.phase = 'day';
  state.day = dayNum;
  state.dayTimeLeft = cfg.durationSec;
  state.spawnTimer = 3.2;
  state.vipSpawnedThisDay = false;
  state.cauldron = [];
  state.heat = 'simmer';
  state.decanting = false;
  state.brewProgress = 0;
  state.readyPotion = null;
  state.customers = [];
  state.dayStats = { earned: 0, served: 0, missed: 0, tips: 0, rentPaid: 0, vipServed: 0 };

  if (state.upgrades.window_box && dayNum > 1) {
    for (const id of ['ember_root', 'moonleaf', 'frost_salt', 'honey_sap']) {
      state.stock[id] = Math.min(20, (state.stock[id] || 0) + 2);
    }
  }

  // Day 1 opens reliably with a known starter recipe (Hearth Tonic) so the guided first brew feels effortless
  if (state.mode === 'campaign' && dayNum === 1 && state.totalServed === 0) {
    spawnSpecificCustomer(state, 'maren', 'hearth_tonic', false);
  } else {
    spawnCustomer(state, 0.25);
  }
  state.lastEvent = state.mode === 'endless'
    ? `Endless Day ${cfg.day}: ${cfg.title} — ${cfg.storyNote}`
    : `Day ${cfg.day}: ${cfg.title} — ${cfg.storyNote}`;
  return state;
}
function spawnSpecificCustomer(state, villagerId, recipeId, isVip = false, customLine = null) {
  const cfg = getDayConfig(state.day, state.mode);
  const recipe = RECIPE_MAP[recipeId] || RECIPES[0];
  const villager = VILLAGERS.find((v) => v.id === villagerId) || VILLAGERS[0];
  const patienceMult = state.upgrades.lantern_oil ? 1.42 : 1.0;
  const maxPatience = Math.round((cfg.patienceSec + (isVip ? 6 : 0)) * patienceMult);

  const cust = {
    uid: state.nextCustomerUid++,
    villagerId: villager.id,
    villagerName: villager.name,
    villagerRole: villager.role,
    recipeId: recipe.id,
    recipeName: recipe.name,
    hint: customLine || recipe.hints[(state.nextCustomerUid + state.day) % recipe.hints.length],
    patience: maxPatience,
    maxPatience,
    isVip,
    enteredAt: state.dayTimeLeft,
  };
  state.customers.push(cust);
  return cust;
}
function spawnCustomer(state, rand = Math.random()) {
  const cfg = getDayConfig(state.day, state.mode);
  if (state.customers.length >= cfg.maxQueue) return null;

  // Trigger each day's memorable VIP Story Order around the midpoint of the day
  if (!state.vipSpawnedThisDay && cfg.vip && state.dayTimeLeft <= cfg.durationSec * 0.62 && state.dayTimeLeft > 22) {
    state.vipSpawnedThisDay = true;
    return spawnSpecificCustomer(state, cfg.vip.villagerId, cfg.vip.recipeId, true, cfg.vip.line);
  }

  const pool = RECIPES.slice(0, cfg.unlockedCount);
  const idx = Math.floor(rand * pool.length) % pool.length;
  const recipe = pool[idx];

  const activeVillagers = new Set(state.customers.map((c) => c.villagerId));
  const standardVillagers = VILLAGERS.filter((v) => v.id !== 'lyra');
  const avail = standardVillagers.filter((v) => !activeVillagers.has(v.id));
  const vList = avail.length ? avail : standardVillagers;
  const villager = vList[(state.nextCustomerUid - 1) % vList.length];

  return spawnSpecificCustomer(state, villager.id, recipe.id, false);
}

/**
 * Live tactile cauldron aroma readout — rewards experimentation and deduction without giving away undiscovered recipes prematurely.
 */
function getCauldronAroma(state) {
  if (state.readyPotion) {
    return state.readyPotion.isSludge
      ? { tone: 'warn', text: `Bottled ${state.readyPotion.name} — dump in ash basin [X]` }
      : { tone: 'ready', text: `Ready: ${state.readyPotion.name} — click a matching villager to serve` };
  }
  if (!state.cauldron.length) {
    return { tone: 'idle', text: 'Cauldron clear — drop 2–3 herbs to begin brewing' };
  }
  if (state.cauldron.length === 1) {
    const ing = INGREDIENT_MAP[state.cauldron[0]];
    return { tone: 'info', text: `Steeping ${ing.name} (${ing.aroma}) — add 1 or 2 more herbs` };
  }
  const res = resolveBrew(state.cauldron, state.heat);
  if (!res.isSludge) {
    const known = state.discovered.includes(res.recipeId);
    return {
      tone: 'good',
      text: known
        ? `Aroma lock: ${res.name} ready to decant [Space]`
        : 'Rich harmonious aroma! Decant now to discover a new recipe [Space]',
    };
  }
  if (res.wrongHeat) {
    return {
      tone: 'heat',
      text: `Promising herbs, wrong flame — try ${res.hintHeat === 'boil' ? 'High Boil [B]' : 'Gentle Simmer [B]'}!`,
    };
  }
  if (state.cauldron.length === 2) {
    const sorted2 = [...state.cauldron].sort();
    const canExtend = RECIPES.some(
      (r) => r.ingredients.length === 3 && sorted2.every((id) => r.ingredients.includes(id))
    );
    if (canExtend) {
      return { tone: 'info', text: 'Deep masterwork base — add a 3rd herb to complete the remedy!' };
    }
  }
  return { tone: 'warn', text: 'Bitter murky vapor — check the Grimoire [G] or Dump [X]' };
}

/**
 * Gentle Day-1 first-brew guidance step (vanishes automatically once the player serves their first order!)
 */
function getFirstBrewGuide(state) {
  if (state.mode === 'endless' || state.phase !== 'day' || state.day !== 1 || state.totalServed > 0 || !state.customers.length) {
    return null;
  }
  const target = RECIPE_MAP[state.customers[0].recipeId];
  if (!target) return null;
  if (state.readyPotion && state.readyPotion.recipeId === target.id) {
    return { step: 3, highlightIngredient: null, highlightDecant: false, highlightServe: true, text: `Step 3: Click ${state.customers[0].villagerName} (or press Q) to serve ${target.name}!` };
  }
  if (state.decanting) {
    return { step: 2, highlightIngredient: null, highlightDecant: false, highlightServe: false, text: 'Bottling elixir...' };
  }
  const needed = target.ingredients.filter((id) => !state.cauldron.includes(id));
  if (needed.length > 0) {
    const nextIng = INGREDIENT_MAP[needed[0]];
    return {
      step: 1,
      highlightIngredient: nextIng.id,
      highlightDecant: false,
      highlightServe: false,
      text: `First Brew Guide: Drop ${nextIng.name} [${nextIng.key}] into the cauldron for ${target.name}.`,
    };
  }
  return {
    step: 2,
    highlightIngredient: null,
    highlightDecant: true,
    highlightServe: false,
    text: 'Step 2: Press Decant Vial [Space] to bottle your Hearth Tonic!',
  };
}
function addIngredient(state, ingredientId) {
  if (state.phase !== 'day') return { ok: false, reason: 'not_day' };
  if (state.decanting || state.readyPotion) return { ok: false, reason: 'busy' };
  if (state.cauldron.length >= 3) return { ok: false, reason: 'full' };
  if (!INGREDIENT_MAP[ingredientId]) return { ok: false, reason: 'unknown' };
  if ((state.stock[ingredientId] || 0) <= 0) return { ok: false, reason: 'out_of_stock' };

  state.stock[ingredientId] -= 1;
  state.cauldron.push(ingredientId);
  state.lastEvent = `Added ${INGREDIENT_MAP[ingredientId].name} to the cauldron.`;
  return { ok: true, ingredient: INGREDIENT_MAP[ingredientId] };
}
function toggleHeat(state) {
  if (state.phase !== 'day' || state.decanting) return state.heat;
  state.heat = state.heat === 'simmer' ? 'boil' : 'simmer';
  state.lastEvent = state.heat === 'boil' ? 'Pumped bellows to High Boil.' : 'Settled embers to Gentle Simmer.';
  return state.heat;
}
function dumpCauldron(state) {
  if (state.phase !== 'day') return false;
  if (!state.cauldron.length && !state.readyPotion) return false;
  state.cauldron = [];
  state.decanting = false;
  state.brewProgress = 0;
  state.readyPotion = null;
  state.lastEvent = 'Emptied the cauldron into the ash basin.';
  return true;
}
function resolveBrew(ingredientIds, heat) {
  if (!ingredientIds || ingredientIds.length < 2) {
    return {
      id: 'murky_sludge',
      name: 'Murky Sludge',
      color: '#5b5e50',
      price: 0,
      isSludge: true,
      recipeId: null,
      wrongHeat: false,
    };
  }
  const exact = RECIPE_BY_KEY[recipeKey(ingredientIds, heat)];
  if (exact) {
    return {
      id: exact.id,
      name: exact.name,
      color: exact.color,
      price: exact.price,
      isSludge: false,
      recipeId: exact.id,
      heat: exact.heat,
      wrongHeat: false,
    };
  }
  const altHeat = heat === 'simmer' ? 'boil' : 'simmer';
  const near = RECIPE_BY_KEY[recipeKey(ingredientIds, altHeat)];
  return {
    id: 'murky_sludge',
    name: near ? `Scorched ${near.name}` : 'Murky Sludge',
    color: near ? '#7a5c54' : '#5b5e50',
    price: 0,
    isSludge: true,
    recipeId: null,
    wrongHeat: Boolean(near),
    hintHeat: near ? altHeat : null,
  };
}
function startDecant(state) {
  if (state.phase !== 'day') return { ok: false, reason: 'not_day' };
  if (state.decanting || state.readyPotion) return { ok: false, reason: 'busy' };
  if (state.cauldron.length < 2) return { ok: false, reason: 'need_two' };
  state.decanting = true;
  state.brewProgress = 0;
  state.lastEvent = 'Decanting shimmering elixir into a glass vial...';
  return { ok: true };
}
function finishDecant(state) {
  const potion = resolveBrew(state.cauldron, state.heat);
  state.cauldron = [];
  state.decanting = false;
  state.brewProgress = 0;
  state.readyPotion = potion;
  let newlyDiscovered = false;
  if (!potion.isSludge && !state.discovered.includes(potion.recipeId)) {
    state.discovered.push(potion.recipeId);
    newlyDiscovered = true;
  }
  if (potion.isSludge) {
    state.lastEvent = potion.wrongHeat
      ? `${potion.name}! Wrong flame — switch to ${potion.hintHeat === 'boil' ? 'High Boil' : 'Gentle Simmer'}.`
      : 'Murky Sludge — dump it [X] and consult your Grimoire [G].';
  } else {
    state.lastEvent = newlyDiscovered
      ? `Discovered ${potion.name}! Recorded in your Grimoire.`
      : `Bottled ${potion.name}. Click a matching villager to serve!`;
  }
  return { potion, newlyDiscovered };
}
function serveCustomer(state, customerUid) {
  if (state.phase !== 'day') return { ok: false, reason: 'not_day' };
  if (!state.readyPotion) return { ok: false, reason: 'no_potion' };
  const idx = state.customers.findIndex((c) => c.uid === customerUid);
  if (idx === -1) return { ok: false, reason: 'no_customer' };

  const cust = state.customers[idx];
  const potion = state.readyPotion;

  if (potion.isSludge || potion.recipeId !== cust.recipeId) {
    state.streak = 0;
    cust.patience = Math.max(2, cust.patience - 5);
    state.lastEvent = `${cust.villagerName} shook their head — they asked for ${cust.recipeName}.`;
    return { ok: false, reason: 'wrong_order', expected: cust.recipeName };
  }

  const ratio = cust.patience / cust.maxPatience;
  let payout = potion.price;
  if (state.upgrades.brass_scales) payout = Math.round(payout * 1.25);
  if (state.upgrades.copper_bellows && potion.heat === 'boil') payout += 3;

  // VIP brisk delivery doubles base coin!
  let vipBonus = 0;
  if (cust.isVip) {
    vipBonus = ratio >= 0.45 ? payout : Math.round(payout * 0.5);
    state.vipServed += 1;
    state.dayStats.vipServed += 1;
  }

  const speedTip = ratio >= 0.6 ? 4 : ratio >= 0.35 ? 2 : 0;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const streakBonus = state.streak >= 3 ? Math.min(6, state.streak) : 0;
  const tip = speedTip + streakBonus + vipBonus;
  const total = payout + tip;

  state.gold += total;
  state.totalEarned += total;
  state.totalServed += 1;
  state.dayStats.earned += total;
  state.dayStats.served += 1;
  state.dayStats.tips += tip;
  state.readyPotion = null;
  state.customers.splice(idx, 1);
  state.lastEvent = cust.isVip
    ? `VIP Order Fulfilled! ${cust.villagerName} paid +${total}g for ${potion.name}!`
    : `Served ${cust.villagerName} ${potion.name} for +${total}g${tip ? ` (incl. +${tip}g tip)` : ''}!`;

  return { ok: true, total, payout, tip, vipBonus, customer: cust, potion };
}
function tickDay(state, dtSec, rand = Math.random, editionConfig = null) {
  if (state.phase !== 'day') return [];
  const events = [];
  const cfg = getDayConfig(state.day, state.mode);

  if (state.decanting) {
    const decantTime = state.upgrades.copper_bellows ? 0.58 : 0.92;
    state.brewProgress = Math.min(1, state.brewProgress + dtSec / decantTime);
    if (state.brewProgress >= 1) {
      const res = finishDecant(state);
      events.push({ type: 'decant_done', ...res });
    }
  }

  // Let the first guided brew finish before either pressure timer starts.
  const tutorialPaused = state.mode === 'campaign' && state.day === 1 && state.totalServed < 1;
  const countdownSec = tutorialPaused ? 0 : dtSec;
  state.dayTimeLeft = Math.max(0, state.dayTimeLeft - countdownSec);

  for (let i = state.customers.length - 1; i >= 0; i--) {
    const c = state.customers[i];
    c.patience -= countdownSec;
    if (c.patience <= 0) {
      state.customers.splice(i, 1);
      state.streak = 0;
      state.totalMissed += 1;
      state.dayStats.missed += 1;
      state.lastEvent = `${c.villagerName} left empty-handed into the harbor dusk.`;
      events.push({ type: 'customer_left', customer: c });
    }
  }

  if (state.dayTimeLeft > 8) {
    state.spawnTimer -= dtSec;
    if (state.spawnTimer <= 0 || state.customers.length === 0) {
      const spawned = spawnCustomer(state, typeof rand === 'function' ? rand() : 0.4);
      if (spawned) {
        events.push({ type: 'customer_arrived', customer: spawned });
      }
      state.spawnTimer = cfg.spawnInterval;
    }
  }

  if (state.dayTimeLeft <= 0) {
    endDay(state, editionConfig);
    events.push({ type: 'day_ended', phase: state.phase });
  }

  return events;
}
function endDay(state) {
  const cfg = getDayConfig(state.day);
  state.customers = [];
  state.decanting = false;
  state.brewProgress = 0;
  state.cauldron = [];
  state.readyPotion = null;

  if (state.gold < cfg.rent) {
    state.dayStats.rentPaid = state.gold;
    state.phase = 'gameover';
    state.lastEvent = `Short of Day ${cfg.day} Guild Rent (${cfg.rent}g). The apothecary shuttered its doors.`;
    return state.phase;
  }

  state.gold -= cfg.rent;
  state.dayStats.rentPaid = cfg.rent;

  if (state.day >= DAYS.length) {
    state.phase = 'demo_complete';
    state.lastEvent = `You cleared Day ${DAYS.length} of the free demo! Continue into Days 3–5, Masterwork 3-herb elixirs, and Endless Cozy Mode in the Complete Offline Edition.`;
    return state.phase;
  }

  state.phase = 'evening';
  state.lastEvent = `Paid ${cfg.rent}g Guild Rent. Restock herbs or upgrade your counter before Day ${state.day + 1}.`;
  return state.phase;
}
function buyStock(state, ingredientId, qty = 3) {
  if (state.phase !== 'evening') return { ok: false, reason: 'not_evening' };
  const ing = INGREDIENT_MAP[ingredientId];
  if (!ing) return { ok: false, reason: 'unknown' };
  const totalCost = ing.cost * qty;
  if (state.gold < totalCost) return { ok: false, reason: 'no_gold' };
  state.gold -= totalCost;
  state.stock[ingredientId] = Math.min(25, (state.stock[ingredientId] || 0) + qty);
  state.lastEvent = `Bought ${qty}x ${ing.name} for ${totalCost}g.`;
  return { ok: true, cost: totalCost };
}
function buyUpgrade(state, upgradeId) {
  if (state.phase !== 'evening') return { ok: false, reason: 'not_evening' };
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return { ok: false, reason: 'unknown' };
  if (state.upgrades[upgradeId]) return { ok: false, reason: 'owned' };
  if (state.gold < up.cost) return { ok: false, reason: 'no_gold' };
  state.gold -= up.cost;
  state.upgrades[upgradeId] = true;
  state.lastEvent = `Installed ${up.name}!`;
  return { ok: true, upgrade: up };
}
function advanceToNextDay(state) {
  if (state.phase !== 'evening') return false;
  startDay(state, state.day + 1);
  return true;
}
function serializeState(state) {
  return JSON.stringify({
    version: 2,
    mode: state.mode || 'campaign',
    day: state.day,
    phase: state.phase === 'day' ? 'day' : state.phase,
    gold: state.gold,
    totalEarned: state.totalEarned,
    totalServed: state.totalServed,
    totalMissed: state.totalMissed,
    vipServed: state.vipServed,
    streak: state.streak,
    bestStreak: state.bestStreak,
    stock: state.stock,
    upgrades: state.upgrades,
    discovered: state.discovered,
  });
}
function deserializeState(raw) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || (data.version !== 1 && data.version !== 2)) return null;
    const s = createInitialState();
    s.day = Math.min(DAYS.length, Math.max(1, Number(data.day) || 1));
    s.gold = Number(data.gold) || 0;
    s.totalEarned = Number(data.totalEarned) || 0;
    s.totalServed = Number(data.totalServed) || 0;
    s.totalMissed = Number(data.totalMissed) || 0;
    s.vipServed = Number(data.vipServed) || 0;
    s.streak = Number(data.streak) || 0;
    s.bestStreak = Number(data.bestStreak) || 0;
    s.stock = { ...s.stock, ...(data.stock || {}) };
    s.upgrades = { ...(data.upgrades || {}) };
    s.discovered = Array.isArray(data.discovered) && data.discovered.length ? data.discovered : s.discovered;
    if (data.phase === 'evening') {
      s.phase = 'evening';
    } else {
      startDay(s, s.day);
    }
    return s;
  } catch {
    return null;
  }
}
function getRecipeById(id) {
  return RECIPE_MAP[id] || null;
}


  /* --- js/audio.js --- */
// Vial & Hearth — Cozy Procedural WebAudio Foley + Ambient Celtic Harp & Hearth Crackle

class SoundDesk {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.stepIdx = 0;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startAmbience() {
    if (this.musicTimer || typeof window === 'undefined') return;
    // Warm D-minor / F-major cozy lantern tavern pentatonic arp
    const motif = [
      293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
      261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
      220.0, 293.66, 349.23, 440.0, 392.0, 349.23,
      196.0, 293.66, 392.0, 440.0, 349.23, 293.66,
    ];
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicEnabled) return;
      const ctx = this.ensure();
      if (!ctx || ctx.state !== 'running') return;
      const freq = motif[this.stepIdx % motif.length];
      this.stepIdx += 1;
      // Soft plucked harp voice
      this.tone(freq, 0.72, 'triangle', 0.028, 0);
      this.tone(freq * 2, 0.35, 'sine', 0.008, 0.01);
      // Occasional subtle fireplace crackle pop
      if (Math.random() < 0.35) {
        this.crackle();
      }
    }, 620);
  }

  crackle() {
    const ctx = this.ensure();
    if (!ctx) return;
    const dur = 0.035;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 1400;
    const g = ctx.createGain();
    g.gain.value = 0.022;
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    return this.musicEnabled;
  }

  tone(freq, dur = 0.14, type = 'sine', gainPeak = 0.12, delay = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  playDrop(slotIndex = 0) {
    const base = 360 + slotIndex * 90;
    this.tone(base, 0.12, 'triangle', 0.12, 0, base * 1.48);
    this.tone(base * 2.1, 0.07, 'sine', 0.055, 0.025);
  }

  playHeat(isBoil) {
    if (isBoil) {
      this.tone(145, 0.2, 'sawtooth', 0.055, 0, 235);
      this.tone(270, 0.13, 'triangle', 0.05, 0.05, 360);
    } else {
      this.tone(250, 0.17, 'sine', 0.065, 0, 155);
    }
  }

  playDecant() {
    this.tone(440, 0.13, 'sine', 0.09, 0, 580);
    this.tone(580, 0.15, 'triangle', 0.09, 0.08, 760);
  }

  playCorkPop(isSludge) {
    if (isSludge) {
      this.tone(185, 0.16, 'sawtooth', 0.075, 0, 110);
      this.tone(130, 0.18, 'triangle', 0.065, 0.07, 92);
    } else {
      this.tone(540, 0.09, 'sine', 0.11, 0, 820);
      this.tone(820, 0.16, 'triangle', 0.1, 0.05);
    }
  }

  playCoin(big = false) {
    this.tone(880, 0.12, 'sine', 0.1, 0);
    this.tone(1174.66, 0.18, 'sine', 0.1, 0.065);
    if (big) {
      this.tone(1567.98, 0.24, 'triangle', 0.095, 0.13);
      this.tone(1760.0, 0.26, 'sine', 0.08, 0.2);
    }
  }

  playBell(vip = false) {
    if (vip) {
      this.tone(880, 0.24, 'triangle', 0.08, 0);
      this.tone(1174.66, 0.28, 'sine', 0.085, 0.1);
      this.tone(1567.98, 0.34, 'sine', 0.08, 0.2);
    } else {
      this.tone(1046.5, 0.3, 'sine', 0.065, 0);
      this.tone(2093, 0.2, 'sine', 0.025, 0.02);
    }
  }

  playDiscovery() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      this.tone(f, 0.24, 'triangle', 0.1, idx * 0.075);
    });
  }

  playError() {
    this.tone(220, 0.13, 'sawtooth', 0.065, 0, 172);
  }

  playDump() {
    this.tone(260, 0.14, 'triangle', 0.075, 0, 115);
  }
}
const soundDesk = new SoundDesk();


  /* --- js/renderer.js --- */
// Vial & Hearth — Painterly Candlelit Apothecary Canvas Renderer v1.0 (60 FPS)

const VILLAGER_MAP = Object.fromEntries(VILLAGERS.map((v) => [v.id, v]));

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixColors(hexList) {
  if (!hexList.length) return '#324854';
  let r = 0, g = 0, b = 0;
  for (const h of hexList) {
    const [cr, cg, cb] = hexToRgb(h);
    r += cr; g += cg; b += cb;
  }
  const n = hexList.length;
  return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
}
class ApothecaryRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.weatherDrops = [];
    this.popups = [];
    this.time = 0;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.customerHitboxes = [];

    // Load painterly apothecary backdrop image with graceful fallback
    this.bgImage = new Image();
    this.bgReady = false;
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_apothecary.jpg';

    // Preload painterly watercolor villager portraits
    this.portraits = {};
    for (const v of VILLAGERS) {
      const img = new Image();
      img.src = `assets/portraits/${v.id}.png`;
      this.portraits[v.id] = img;
    }

    // Seed ambient weather motes
    for (let i = 0; i < 28; i++) {
      this.weatherDrops.push({
        x: Math.random() * 960,
        y: Math.random() * 340,
        vx: -12 - Math.random() * 14,
        vy: 35 + Math.random() * 55,
        r: 1.5 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  triggerShake(amp = 4) {
    this.shakeAmp = amp;
    this.shakeTime = 0.22;
  }

  spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 30 + Math.random() * 78;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        r: 2.2 + Math.random() * 3.6,
        color,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
      });
    }
  }

  spawnPopup(x, y, text, color = '#ffe082') {
    this.popups.push({ x, y, text, color, life: 1.45, maxLife: 1.45 });
  }

  update(dt, state) {
    this.time += dt;
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    // Cauldron bubbles & fragrant steam curls
    if (Math.random() < (state.heat === 'boil' ? 0.65 : 0.28)) {
      const colors = state.cauldron.map((id) => INGREDIENT_MAP[id]?.glow || '#8ecae6');
      const col = colors.length ? colors[Math.floor(Math.random() * colors.length)] : '#84b0c7';
      this.particles.push({
        x: 480 + (Math.random() - 0.5) * 92,
        y: 382 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 16,
        vy: -(state.heat === 'boil' ? 54 : 26) - Math.random() * 20,
        r: state.heat === 'boil' ? 3 + Math.random() * 4 : 2 + Math.random() * 2.4,
        color: col,
        life: 0.85 + Math.random() * 0.55,
        maxLife: 1.4,
      });
    }

    // Brick hearth rising embers
    if (Math.random() < (state.heat === 'boil' ? 0.42 : 0.2)) {
      this.particles.push({
        x: 480 + (Math.random() - 0.5) * 105,
        y: 468,
        vx: (Math.random() - 0.5) * 26,
        vy: -32 - Math.random() * 38,
        r: 1.8 + Math.random() * 2,
        color: state.heat === 'boil' ? '#ff8b3d' : '#f5c767',
        life: 0.48 + Math.random() * 0.4,
        maxLife: 0.88,
      });
    }

    for (const d of this.weatherDrops) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > 330) { d.y = 30; d.x = 340 + Math.random() * 280; }
      if (d.x < 330) d.x = 620;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y -= 30 * dt;
      pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  getCustomerAtCanvasPoint(cx, cy) {
    for (const box of this.customerHitboxes) {
      if (cx >= box.x && cx <= box.x + box.w && cy >= box.y && cy <= box.y + box.h) {
        return box.uid;
      }
    }
    return null;
  }

  render(state) {
    const ctx = this.ctx;
    const W = this.canvas.width; // 960
    const H = this.canvas.height; // 500
    const flicker = Math.sin(this.time * 6.8) * 0.045 + Math.cos(this.time * 11.2) * 0.025;
    const dayCfg = DAYS[(Math.max(1, state.day) - 1) % DAYS.length];

    ctx.save();
    if (this.shakeTime > 0) {
      const mag = this.shakeAmp * (this.shakeTime / 0.22);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Painterly apothecary backdrop (or warm fallback while loading)
    if (this.bgReady) {
      ctx.drawImage(this.bgImage, 0, 0, W, H);
      // Slight darkening veil at upper area so order cards pop cleanly
      const topShade = ctx.createLinearGradient(0, 0, 0, 330);
      topShade.addColorStop(0, 'rgba(10, 7, 15, 0.22)');
      topShade.addColorStop(1, 'rgba(10, 7, 15, 0.04)');
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, W, 330);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#140f19');
      bgGrad.addColorStop(0.68, '#231824');
      bgGrad.addColorStop(1, '#2b1b19');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Dynamic Weather in Arched Window (Rain on Day 3, Solstice Lanterns on Days 4-5)
    if (dayCfg.weather === 'rain') {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(392, 48, 176, 260, [88, 88, 4, 4]);
      ctx.clip();
      ctx.strokeStyle = 'rgba(165, 210, 255, 0.35)';
      ctx.lineWidth = 1.4;
      for (const d of this.weatherDrops) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + 12);
        ctx.stroke();
      }
      ctx.restore();
    } else if (dayCfg.weather === 'lanterns' || dayCfg.weather === 'solstice') {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(392, 48, 176, 260, [88, 88, 4, 4]);
      ctx.clip();
      for (let i = 0; i < 8; i++) {
        const lx = 412 + ((i * 23 + this.time * 5) % 140);
        const ly = 285 - ((i * 37 + this.time * 14) % 210);
        ctx.fillStyle = 'rgba(255, 212, 118, 0.8)';
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Flickering Volumetric Candlelight Bloom over painted hanging lanterns
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [164, 796].forEach((lx) => {
      const r = (state.upgrades.lantern_oil ? 165 : 125) * (1 + flicker);
      const g = ctx.createRadialGradient(lx, 102, 4, lx, 102, r);
      g.addColorStop(0, 'rgba(255, 214, 128, 0.36)');
      g.addColorStop(0.45, 'rgba(235, 148, 62, 0.13)');
      g.addColorStop(1, 'rgba(235, 148, 62, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 102, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 4. Waiting Villagers standing behind the painted oak counter (counter edge y = 342)
    this.customerHitboxes = [];
    const slotXs = [180, 480, 780];
    state.customers.forEach((cust, idx) => {
      const sx = slotXs[idx % slotXs.length];
      this.drawCustomer(ctx, cust, sx, 344, state.readyPotion, idx);
    });

    // Subtle dark vignette edge along counter front so cauldron & serving tray read crisp
    const counterShade = ctx.createLinearGradient(0, 342, 0, H);
    counterShade.addColorStop(0, 'rgba(18, 10, 12, 0.14)');
    counterShade.addColorStop(1, 'rgba(12, 7, 10, 0.45)');
    ctx.fillStyle = counterShade;
    ctx.fillRect(0, 342, W, H - 342);

    // 5. Counter Brass Bell (left) & Optional Brass Scales Upgrade
    this.drawCounterBell(ctx, 88, 396);
    if (state.upgrades.brass_scales) {
      this.drawBrassScales(ctx, 210, 402);
    }

    // 6. Hammered-Copper Cauldron centered over painted brick hearth niche
    this.drawCauldronStation(ctx, 480, 408, state, flicker);

    // 7. Velvet Serving Tray & Glowing Corked Elixir Vial (right)
    this.drawServingMat(ctx, 780, 396, state);

    // 8. Rising Bubbles, Embers & Sparkle Bursts
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. Floating Gold / VIP Coin Popups
    for (const pop of this.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.4));
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#120b14';
      ctx.fillText(pop.text, pop.x + 2, pop.y + 2);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawCounterBell(ctx, x, y) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(x - 5, y - 8, 2, x, y, 20);
    g.addColorStop(0, '#ffe8a8');
    g.addColorStop(0.6, '#cf9d48');
    g.addColorStop(1, '#7a5420');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 17, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#6e4a1c';
    ctx.fillRect(x - 21, y, 42, 6);
    ctx.fillStyle = '#fff0be';
    ctx.fillRect(x - 3, y - 21, 6, 4);
  }

  drawBrassScales(ctx, x, y) {
    ctx.strokeStyle = '#e0b057';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 38);
    ctx.moveTo(x - 26, y - 34);
    ctx.lineTo(x + 26, y - 34);
    ctx.stroke();
    ctx.fillStyle = '#996d2c';
    ctx.fillRect(x - 18, y, 36, 6);
    ctx.fillStyle = '#cf9e46';
    ctx.beginPath();
    ctx.arc(x - 26, y - 16, 11, 0, Math.PI);
    ctx.arc(x + 26, y - 16, 11, 0, Math.PI);
    ctx.fill();
  }

  drawCustomer(ctx, cust, cx, counterY, readyPotion, slotIndex) {
    const v = VILLAGER_MAP[cust.villagerId] || VILLAGERS[0];
    const bob = Math.sin(this.time * 3.0 + cust.uid) * 2.4;
    const ratio = Math.max(0, Math.min(1, cust.patience / cust.maxPatience));
    const isMatch = readyPotion && !readyPotion.isSludge && readyPotion.recipeId === cust.recipeId;
    const keyTag = ['Q', 'W', 'E'][slotIndex] || 'Q';

    // Generous clickable region covering portrait + order card
    this.customerHitboxes.push({ uid: cust.uid, x: cx - 128, y: 120, w: 256, h: 226 });

    // Soft candlelight rim halo behind portrait
    const rim = ctx.createRadialGradient(cx, counterY - 58, 10, cx, counterY - 58, 76);
    rim.addColorStop(0, cust.isVip ? 'rgba(255, 214, 102, 0.42)' : 'rgba(255, 198, 120, 0.22)');
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(cx, counterY - 58, 76, 0, Math.PI * 2);
    ctx.fill();

    // Render hand-painted watercolor portrait seamlessly behind oak counter (fallback to silhouette while loading)
    const pImg = this.portraits[cust.villagerId];
    if (pImg && pImg.complete && pImg.naturalWidth > 0) {
      const targetH = 128;
      const scale = targetH / pImg.naturalHeight;
      const drawW = pImg.naturalWidth * scale;
      const drawH = targetH;
      ctx.save();
      // Clip cleanly at the oak counter top so the bust rests naturally behind the counter
      ctx.beginPath();
      ctx.rect(cx - 120, 190, 240, counterY - 186);
      ctx.clip();
      ctx.drawImage(pImg, cx - drawW / 2, counterY - drawH + 10 + bob, drawW, drawH);
      ctx.restore();
    } else {
      ctx.fillStyle = v.cloak;
      ctx.beginPath();
      ctx.roundRect(cx - 44, counterY - 54 + bob, 88, 56, [30, 30, 4, 4]);
      ctx.fill();
      ctx.fillStyle = v.skin;
      ctx.beginPath();
      ctx.arc(cx, counterY - 72 + bob, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parchment-and-Brass Order Card cleanly positioned ABOVE watercolor portrait head
    const cardW = 264, cardH = 86;
    const cardX = cx - cardW / 2;
    const cardY = 120;

    ctx.fillStyle = isMatch ? 'rgba(20, 52, 38, 0.95)' : 'rgba(22, 16, 29, 0.94)';
    ctx.strokeStyle = isMatch ? '#6ee7b7' : (cust.isVip ? '#ffd166' : (ratio < 0.3 ? '#ef6461' : '#c99848'));
    ctx.lineWidth = isMatch || cust.isVip ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    // Header row: Villager Name · Requested Potion (+ VIP seal)
    ctx.textAlign = 'left';
    ctx.font = cust.isVip ? 'bold 11.5px Georgia, serif' : 'bold 12.5px Georgia, serif';
    ctx.fillStyle = cust.isVip ? '#ffe082' : '#f5d28c';
    const titlePrefix = cust.isVip ? '★ VIP · ' : '';
    ctx.fillText(`${titlePrefix}${cust.villagerName} · ${cust.recipeName}`, cardX + 10, cardY + 20, cardW - 44);

    // Key badge
    ctx.textAlign = 'right';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.fillStyle = '#a99cb5';
    ctx.fillText(`[${keyTag}]`, cardX + cardW - 10, cardY + 20);

    // Wrapped 2-line charming hint
    ctx.textAlign = 'left';
    ctx.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = '#e5deeb';
    const words = cust.hint.split(' ');
    let l1 = '', l2 = '';
    for (const w of words) {
      if ((l1 + ' ' + w).trim().length <= 36) l1 = (l1 + ' ' + w).trim();
      else l2 = (l2 + ' ' + w).trim();
    }
    ctx.fillText(l1, cardX + 10, cardY + 40);
    if (l2) ctx.fillText(l2.slice(0, 38), cardX + 10, cardY + 57);

    // Patience lantern bar
    ctx.fillStyle = '#2d2236';
    ctx.beginPath();
    ctx.roundRect(cardX + 10, cardY + 70, cardW - 20, 8, 4);
    ctx.fill();
    ctx.fillStyle = ratio > 0.5 ? '#5fe0a0' : ratio > 0.25 ? '#f0b849' : '#ef6461';
    ctx.beginPath();
    ctx.roundRect(cardX + 10, cardY + 70, Math.max(4, Math.round((cardW - 20) * ratio)), 8, 4);
    ctx.fill();

    // Prominent Serve CTA cleanly above counter edge (never colliding with cauldron orbs)
    if (isMatch) {
      ctx.fillStyle = '#5fe0a0';
      ctx.beginPath();
      ctx.roundRect(cx - 72, counterY - 38, 144, 24, 7);
      ctx.fill();
      ctx.fillStyle = '#071c12';
      ctx.font = 'bold 12px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`CLICK OR [${keyTag}] TO SERVE`, cx, counterY - 22);
    }
  }

  drawCauldronStation(ctx, cx, cy, state, flicker) {
    const isBoil = state.heat === 'boil';

    // Warm firelight bloom inside the painted brick hearth niche
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fRadius = (isBoil ? 128 : 84) * (1 + flicker * 1.4);
    const fGrad = ctx.createRadialGradient(cx, cy + 56, 8, cx, cy + 56, fRadius);
    fGrad.addColorStop(0, isBoil ? 'rgba(255, 132, 52, 0.85)' : 'rgba(242, 168, 72, 0.52)');
    fGrad.addColorStop(1, 'rgba(240, 120, 48, 0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.arc(cx, cy + 56, fRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Animated hearth flame tongues
    const flames = isBoil ? [-38, -19, 0, 19, 38] : [-20, 0, 20];
    flames.forEach((fx, i) => {
      const fh = (isBoil ? 32 : 18) + Math.sin(this.time * 13 + i * 1.8) * 6;
      ctx.fillStyle = i % 2 === 0 ? '#ff8438' : '#ffd56b';
      ctx.beginPath();
      ctx.moveTo(cx + fx - 9, cy + 64);
      ctx.quadraticCurveTo(cx + fx, cy + 64 - fh, cx + fx + 9, cy + 64);
      ctx.fill();
    });

    // Shaded Hammered-Copper / Cast-Iron Cauldron Body
    const bodyGrad = ctx.createRadialGradient(cx - 26, cy - 4, 10, cx, cy + 12, 86);
    if (state.upgrades.copper_bellows) {
      bodyGrad.addColorStop(0, '#c47b47');
      bodyGrad.addColorStop(0.55, '#6b3b24');
      bodyGrad.addColorStop(1, '#261412');
    } else {
      bodyGrad.addColorStop(0, '#5a4d5c');
      bodyGrad.addColorStop(0.55, '#2b2430');
      bodyGrad.addColorStop(1, '#141018');
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 80, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = state.upgrades.copper_bellows ? '#e39c64' : '#63566e';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Copper Rim
    ctx.fillStyle = state.upgrades.copper_bellows ? '#e09658' : '#a67a48';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 74, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swirling Blended Simmering Liquid
    const ingColors = state.cauldron.map((id) => INGREDIENT_MAP[id]?.color || '#64c2ec');
    const liqColor = mixColors(ingColors);
    ctx.fillStyle = liqColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 61, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Swirling specular ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 27, 36 + Math.sin(this.time * 4) * 4, 6, 0, 0.1, Math.PI * 1.2);
    ctx.stroke();

    // Ingredient orb slots hovering softly above cauldron
    for (let i = 0; i < 3; i++) {
      const ox = cx - 46 + i * 46;
      const oy = cy - 60;
      ctx.fillStyle = 'rgba(20, 14, 26, 0.88)';
      ctx.strokeStyle = '#8c6b43';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const id = state.cauldron[i];
      if (id && INGREDIENT_MAP[id]) {
        ctx.fillStyle = INGREDIENT_MAP[id].color;
        ctx.beginPath();
        ctx.arc(ox, oy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(ox - 3, oy - 3, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Decant progress bar
    if (state.decanting) {
      ctx.fillStyle = '#140f1a';
      ctx.beginPath();
      ctx.roundRect(cx - 64, cy + 16, 128, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.roundRect(cx - 61, cy + 19, Math.round(122 * state.brewProgress), 6, 3);
      ctx.fill();
    }

    // Heat mode plaque
    ctx.fillStyle = isBoil ? 'rgba(116, 36, 22, 0.94)' : 'rgba(32, 24, 42, 0.92)';
    ctx.strokeStyle = isBoil ? '#ff944d' : '#a892bd';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 62, cy + 66, 124, 21, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3e0';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isBoil ? 'HIGH BOIL [B]' : 'GENTLE SIMMER [B]', cx, cy + 80);
  }

  drawServingMat(ctx, cx, cy, state) {
    // Brass-trimmed velvet serving tray
    ctx.fillStyle = 'rgba(26, 18, 34, 0.9)';
    ctx.strokeStyle = state.readyPotion && !state.readyPotion.isSludge ? '#f2c86b' : '#8c693a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx - 78, cy - 30, 156, 94, 12);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4bf9e';
    ctx.fillText('SERVING TRAY', cx, cy - 13);

    if (!state.readyPotion) {
      ctx.fillStyle = '#7c6e8a';
      ctx.font = '12px -apple-system, sans-serif';
      ctx.fillText('Empty Crystal Vial', cx, cy + 28);
      return;
    }

    const p = state.readyPotion;
    // Soft luminous glow behind ready potion
    if (!p.isSludge) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(cx, cy + 18, 4, cx, cy + 18, 36);
      pg.addColorStop(0, p.color + '88');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cx, cy + 18, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Round glass flask + cork + specular highlight
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(cx, cy + 18, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.arc(cx - 7, cy + 11, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4935e';
    ctx.fillRect(cx - 5, cy - 8, 10, 9);

    ctx.fillStyle = p.isSludge ? '#f59286' : '#ffe6a3';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.fillText(p.name, cx, cy + 54);
  }
}


  /* --- js/app.js --- */
// Vial & Hearth — Main Browser Controller v1.0




const BUY_URL = (typeof window !== 'undefined' && window.VIAL_BUY_URL) || 'https://gum.co/u/t3np8bpz';
const EDITION = { mode: 'demo', demoMaxDay: DAYS.length, buyUrl: BUY_URL };
const IS_DEMO = true;

const BOTANICAL_SVGS = {
  ember_root: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3c2 4 6 6 5 11-1 4-4 6-6 6-3 0-5-3-4-7 1-3 3-5 5-10Z" fill="#e86a38"/><path d="M12 10c1 2 2 4 1 7" stroke="#ffd09b" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  moonleaf: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 18C6 9 12 4 19 5c0 7-4 13-14 13Z" fill="#4fd1a5"/><path d="M6 17L16 8" stroke="#c8ffee" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  starbloom: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" fill="#b77cf5"/><circle cx="12" cy="11" r="2.2" fill="#fff2b2"/></svg>`,
  frost_salt: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><polygon points="12,3 19,9 16,20 8,20 5,9" fill="#64c2ec"/><polygon points="12,5 16,10 12,18 8,10" fill="#bcecff" opacity="0.65"/></svg>`,
  honey_sap: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3c4 5.5 7 9.2 7 12.5a7 7 0 0 1-14 0C5 12.2 8 8.5 12 3Z" fill="#f0b849"/><circle cx="10" cy="14" r="2" fill="#fff1bd" opacity="0.7"/></svg>`,
  night_ink: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="9" y="3" width="6" height="4" rx="1" fill="#b58d5e"/><path d="M8 7h8l2 5v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-6l2-5Z" fill="#6b75c9"/><circle cx="13" cy="14" r="2.2" fill="#c3ccff" opacity="0.55"/></svg>`,
};

let state = createInitialState();
let paused = false;
let lastFrame = performance.now();

const canvas = document.getElementById('shop-canvas');
const renderer = new ApothecaryRenderer(canvas);

const $ = (id) => document.getElementById(id);

function saveProgress() {
  try {
    if (state.phase === 'day' || state.phase === 'evening') {
      localStorage.setItem(SAVE_KEY, serializeState(state));
    } else if (state.phase === 'gameover' || state.phase === 'demo_complete') {
      localStorage.removeItem(SAVE_KEY);
    }
  } catch {
    // Ignore private mode storage errors
  }
}

function hasSavedRun() {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

function renderIngredientBar(guide) {
  const bar = $('ingredient-bar');
  bar.innerHTML = '';
  for (const ing of INGREDIENTS) {
    const qty = state.stock[ing.id] || 0;
    const btn = document.createElement('button');
    btn.className = 'ing-btn' + (guide && guide.highlightIngredient === ing.id ? ' guided' : '');
    btn.dataset.id = ing.id;
    btn.disabled = state.phase !== 'day' || qty <= 0 || state.cauldron.length >= 3 || state.decanting || Boolean(state.readyPotion);
    btn.innerHTML = `
      <span class="ing-icon" style="border-color:${ing.color}66">${BOTANICAL_SVGS[ing.id] || ''}</span>
      <span class="ing-meta">
        <strong>${ing.name}</strong>
        <small>[${ing.key}] · Stock: ${qty} · ${ing.aroma}</small>
      </span>
    `;
    btn.addEventListener('click', () => onAddIngredient(ing.id));
    bar.appendChild(btn);
  }
}

function renderGrimoire() {
  const list = $('grimoire-list');
  list.innerHTML = '';
  for (const r of RECIPES) {
    const known = state.discovered.includes(r.id);
    const card = document.createElement('div');
    card.className = 'grimoire-card' + (known ? ' known' : ' unknown');
    const ingNames = r.ingredients
      .map((id) => INGREDIENTS.find((i) => i.id === id)?.name || id)
      .join(' + ');
    card.innerHTML = known
      ? `<div class="g-top"><span class="g-swatch" style="background:${r.color}"></span><strong>${r.name}</strong><span class="g-price">${r.price}g</span></div>
         <div class="g-formula">${ingNames}</div>
         <div class="g-heat">Heat: <strong>${r.heat === 'boil' ? 'High Boil' : 'Gentle Simmer'}</strong> · ${r.tag}</div>`
      : `<div class="g-top"><span class="g-swatch" style="background:#3d3448"></span><strong>${r.name}</strong><span class="g-price">${r.price}g</span></div>
         <div class="g-formula">Undiscovered (${r.ingredients.length} herbs · ${r.heat === 'boil' ? 'High Boil' : 'Gentle Simmer'})</div>
         <div class="g-heat">Clue: "${r.hints[0]}"</div>`;
    list.appendChild(card);
  }
}

function renderEveningShop() {
  const cfg = getDayConfig(state.day, state.mode);
  const nextCfg = getDayConfig(state.day + 1, state.mode);
  $('ev-title').textContent = state.mode === 'endless'
    ? `End of Endless Day ${state.day}: ${cfg.title}`
    : `End of Day ${state.day}: ${cfg.title}`;
  $('ev-summary').textContent = state.mode === 'endless'
    ? `Served ${state.dayStats.served} villagers (${state.dayStats.vipServed} VIP) for +${state.dayStats.earned}g · Cozy Mode (No Rent) · Gold on hand: ${state.gold}g`
    : `Served ${state.dayStats.served} villagers (${state.dayStats.vipServed} VIP) for +${state.dayStats.earned}g · Paid ${state.dayStats.rentPaid}g Guild Rent · Gold on hand: ${state.gold}g · Tomorrow's Rent: ${nextCfg.rent}g`;
  $('btn-ev-title').hidden = state.mode !== 'endless';

  const stockGrid = $('ev-stock-grid');
  stockGrid.innerHTML = '';
  for (const ing of INGREDIENTS) {
    const cost3 = ing.cost * 3;
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `
      <div>
        <span class="ing-dot inline" style="background:${ing.color}"></span>
        <strong>${ing.name}</strong> <span class="muted">(Stock: ${state.stock[ing.id] || 0})</span>
      </div>
      <button class="btn btn-sm" ${state.gold < cost3 ? 'disabled' : ''}>Buy +3 (${cost3}g)</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      const res = buyStock(state, ing.id, 3);
      if (res.ok) {
        soundDesk.playCoin(false);
        saveProgress();
        syncUI();
      }
    });
    stockGrid.appendChild(row);
  }

  const upGrid = $('ev-upgrade-grid');
  upGrid.innerHTML = '';
  for (const up of UPGRADES) {
    const owned = Boolean(state.upgrades[up.id]);
    const card = document.createElement('div');
    card.className = 'upgrade-card' + (owned ? ' owned' : '');
    card.innerHTML = `
      <div>
        <strong>${up.name}</strong>
        <p>${up.desc}</p>
      </div>
      <button class="btn btn-sm ${owned ? 'btn-muted' : 'btn-gold'}" ${owned || state.gold < up.cost ? 'disabled' : ''}>
        ${owned ? 'Installed' : `Buy (${up.cost}g)`}
      </button>
    `;
    card.querySelector('button').addEventListener('click', () => {
      const res = buyUpgrade(state, up.id);
      if (res.ok) {
        soundDesk.playDiscovery();
        saveProgress();
        syncUI();
      }
    });
    upGrid.appendChild(card);
  }
}

function syncUI() {
  const cfg = getDayConfig(state.day, state.mode);
  const guide = getFirstBrewGuide(state);
  const aroma = getCauldronAroma(state);

  const totalDaysLabel = IS_DEMO ? EDITION.demoMaxDay : DAYS.length;
  $('hud-day').textContent = state.mode === 'endless'
    ? `Endless Day ${state.day} · ${cfg.title}`
    : `Day ${state.day}/${totalDaysLabel} · ${cfg.title}`;
  $('hud-gold').textContent = `${state.gold}g`;
  $('hud-rent').textContent = state.mode === 'endless' ? 'Cozy · No Rent' : `Rent: ${cfg.rent}g`;
  $('hud-streak').textContent = `Streak: ${state.streak}`;
  $('hud-time').textContent = `${Math.ceil(state.dayTimeLeft)}s`;
  $('hud-discovered').textContent = `Grimoire ${state.discovered.length}/${RECIPES.length}`;
  $('event-log').textContent = state.lastEvent;

  // Edition-aware title screen presentation
  $('title-eyebrow').textContent = IS_DEMO
    ? `Free Playable Demo · Days 1–${EDITION.demoMaxDay} of Solstice Week`
    : 'Complete Solstice Edition · 5-Day Campaign & Endless Mode';
  $('btn-new-run').textContent = IS_DEMO ? `Play Free Demo (Days 1–${EDITION.demoMaxDay})` : 'Open the Shop (Day 1)';
  $('btn-endless').textContent = IS_DEMO ? 'Endless Mode · Full Edition ($5)' : 'Endless Cozy Mode';
  $('title-demo-bar').hidden = !IS_DEMO;
  if (IS_DEMO) {
    $('title-buy-link').href = EDITION.buyUrl;
    $('btn-buy-full').href = EDITION.buyUrl;
  }
  $('title-endless-best').hidden = true;

  const strip = $('aroma-strip');
  if (guide) {
    strip.dataset.tone = 'guide';
    $('aroma-badge').textContent = 'GUIDE';
    $('aroma-text').textContent = guide.text;
  } else {
    strip.dataset.tone = aroma.tone;
    $('aroma-badge').textContent = aroma.tone === 'heat' ? 'FLAME' : 'AROMA';
    $('aroma-text').textContent = aroma.text;
  }

  $('btn-heat').textContent = state.heat === 'boil' ? 'Heat: High Boil [B]' : 'Heat: Gentle Simmer [B]';
  $('btn-heat').classList.toggle('is-boil', state.heat === 'boil');
  $('btn-decant').disabled = state.phase !== 'day' || state.cauldron.length < 2 || state.decanting || Boolean(state.readyPotion);
  $('btn-decant').classList.toggle('guided', Boolean(guide && guide.highlightDecant));
  $('btn-dump').disabled = state.phase !== 'day' || (!state.cauldron.length && !state.readyPotion);
  $('btn-continue').hidden = !hasSavedRun();

  $('screen-title').hidden = state.phase !== 'title';
  $('screen-evening').hidden = state.phase !== 'evening';
  const isEnd = state.phase === 'victory' || state.phase === 'gameover' || state.phase === 'demo_complete';
  $('screen-end').hidden = !isEnd;

  if (state.phase === 'evening') {
    renderEveningShop();
  } else if (isEnd) {
    const isDemoDone = state.phase === 'demo_complete';
    const isWin = state.phase === 'victory';
    $('end-eyebrow').textContent = isDemoDone
      ? `Free Demo Complete (Days 1–${EDITION.demoMaxDay})`
      : isWin
        ? 'Solstice Week Complete'
        : 'Rent Unpaid';
    $('end-heading').textContent = isDemoDone
      ? 'Solstice Week Awaits!'
      : isWin
        ? 'Master Apothecary of Harbor Lane'
        : 'Apothecary Shuttered';
    $('end-copy').textContent = state.lastEvent;
    $('end-stats').textContent = `Villagers Served: ${state.totalServed} (${state.vipServed} VIP) · Total Gold: ${state.totalEarned}g · Best Streak: ${state.bestStreak} · Grimoire: ${state.discovered.length}/${RECIPES.length}`;
    $('end-unlocks').hidden = !isDemoDone;
    $('btn-buy-full').hidden = !isDemoDone;
    $('btn-victory-endless').hidden = IS_DEMO || !isWin;
    $('btn-replay').textContent = isDemoDone ? `Replay Demo (Days 1–${EDITION.demoMaxDay})` : 'Play Another Week';
    $('btn-replay').classList.toggle('btn-gold', !isDemoDone);
  }

  renderIngredientBar(guide);
  renderGrimoire();
}

function onAddIngredient(id) {
  const res = addIngredient(state, id);
  if (res.ok) {
    soundDesk.playDrop(state.cauldron.length - 1);
    renderer.spawnBurst(480, 368, res.ingredient.glow, 10);
    syncUI();
  } else {
    soundDesk.playError();
  }
}

function onToggleHeat() {
  const next = toggleHeat(state);
  soundDesk.playHeat(next === 'boil');
  if (next === 'boil') renderer.triggerShake(3.5);
  syncUI();
}

function onDecant() {
  const res = startDecant(state);
  if (res.ok) {
    soundDesk.playDecant();
    syncUI();
  } else {
    soundDesk.playError();
  }
}

function onDump() {
  if (dumpCauldron(state)) {
    soundDesk.playDump();
    syncUI();
  }
}

function onServe(uid) {
  const idx = state.customers.findIndex((c) => c.uid === uid);
  const slotXs = [180, 480, 780];
  const sx = slotXs[Math.max(0, idx) % slotXs.length];
  const res = serveCustomer(state, uid);
  if (res.ok) {
    soundDesk.playCoin(res.tip >= 4 || res.vipBonus > 0);
    renderer.spawnBurst(sx, 224, res.potion.color, res.vipBonus > 0 ? 28 : 18);
    renderer.spawnPopup(sx, 186, res.vipBonus > 0 ? `VIP +${res.total}g!` : `+${res.total}g`, '#ffe082');
    saveProgress();
    syncUI();
  } else if (res.reason === 'wrong_order') {
    soundDesk.playError();
    renderer.triggerShake(4);
    renderer.spawnPopup(sx, 186, `Wanted ${res.expected}`, '#ff8a80');
    syncUI();
  }
}

canvas.addEventListener('click', (e) => {
  if (state.phase !== 'day' || paused) return;
  const rect = canvas.getBoundingClientRect();
  const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
  const uid = renderer.getCustomerAtCanvasPoint(cx, cy);
  if (uid != null) onServe(uid);
});

$('btn-new-run').addEventListener('click', () => {
  state = startNewRun();
  paused = false;
  soundDesk.startAmbience();
  soundDesk.playBell(false);
  saveProgress();
  syncUI();
});

$('btn-endless').addEventListener('click', () => {
  window.open(BUY_URL, '_blank', 'noopener');
});

$('btn-victory-endless').addEventListener('click', () => {
  window.open(BUY_URL, '_blank', 'noopener');
});

$('btn-ev-title').addEventListener('click', () => {
  saveProgress();
  state.phase = 'title';
  paused = false;
  syncUI();
});

$('btn-end-title').addEventListener('click', () => {
  state = createInitialState('campaign');
  paused = false;
  syncUI();
});

$('btn-continue').addEventListener('click', () => {
  const loaded = deserializeState(localStorage.getItem(SAVE_KEY));
  if (loaded) {
    state = loaded;
    paused = false;
    soundDesk.startAmbience();
    soundDesk.playBell(false);
    syncUI();
  }
});

$('btn-next-day').addEventListener('click', () => {
  if (advanceToNextDay(state)) {
    soundDesk.playBell(false);
    saveProgress();
    syncUI();
  }
});

$('btn-replay').addEventListener('click', () => {
  state = startNewRun();
  paused = false;
  soundDesk.startAmbience();
  soundDesk.playBell(false);
  saveProgress();
  syncUI();
});

$('btn-heat').addEventListener('click', onToggleHeat);
$('btn-decant').addEventListener('click', onDecant);
$('btn-dump').addEventListener('click', onDump);
$('btn-grimoire').addEventListener('click', () => {
  $('grimoire-drawer').hidden = !$('grimoire-drawer').hidden;
});
$('btn-close-grimoire').addEventListener('click', () => {
  $('grimoire-drawer').hidden = true;
});
$('btn-mute').addEventListener('click', () => {
  const m = soundDesk.toggleMute();
  $('btn-mute').textContent = m ? 'SFX: Off' : 'SFX: On';
});
$('btn-music').addEventListener('click', () => {
  const on = soundDesk.toggleMusic();
  $('btn-music').textContent = on ? 'Music: On' : 'Music: Off';
});
$('btn-pause').addEventListener('click', () => {
  paused = !paused;
  $('btn-pause').textContent = paused ? 'Resume' : 'Pause';
});

window.addEventListener('keydown', (e) => {
  if (state.phase !== 'day' || paused) return;
  if (e.key >= '1' && e.key <= '6') {
    const ing = INGREDIENTS[Number(e.key) - 1];
    if (ing) onAddIngredient(ing.id);
  } else if (e.key.toLowerCase() === 'b') {
    onToggleHeat();
  } else if (e.key === ' ') {
    e.preventDefault();
    onDecant();
  } else if (e.key.toLowerCase() === 'x') {
    onDump();
  } else if (e.key.toLowerCase() === 'g') {
    $('grimoire-drawer').hidden = !$('grimoire-drawer').hidden;
  } else if (['q', 'w', 'e'].includes(e.key.toLowerCase())) {
    const slot = { q: 0, w: 1, e: 2 }[e.key.toLowerCase()];
    if (state.customers[slot]) onServe(state.customers[slot].uid);
  }
});

window.__VIAL_STATE__ = () => state;

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (state.phase === 'day' && !paused) {
    const events = tickDay(state, dt, Math.random, EDITION);
    for (const ev of events) {
      if (ev.type === 'decant_done') {
        soundDesk.playCorkPop(ev.potion.isSludge);
        if (ev.newlyDiscovered) {
          soundDesk.playDiscovery();
          renderer.spawnBurst(780, 378, '#ffd97d', 24);
          renderer.spawnPopup(780, 326, 'New Recipe!', '#8ef5cf');
        }
        syncUI();
      } else if (ev.type === 'customer_arrived') {
        soundDesk.playBell(Boolean(ev.customer.isVip));
        syncUI();
      } else if (ev.type === 'customer_left') {
        soundDesk.playError();
        syncUI();
      } else if (ev.type === 'day_ended') {
        saveProgress();
        syncUI();
      }
    }
    $('hud-time').textContent = `${Math.ceil(state.dayTimeLeft)}s`;
  }

  renderer.update(dt, state);
  renderer.render(state);
  requestAnimationFrame(loop);
}

syncUI();
requestAnimationFrame(loop);

})();
