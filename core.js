// Pure logic for "This Is Your Life" — PRNG, dice, slug keys, seed encoding,
// and the character generator. No DOM access lives here, which keeps this
// module importable from Node so tests can exercise the real implementation.
//
// app.js is the DOM/state shell that imports from this module.

import * as T from "./tables.js";

// =============================================================================
// PRNG and dice
// =============================================================================

// FNV-1a string hash. Tiny, non-cryptographic, deterministic 32-bit hash.
export function fnv1a(s) {
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Mulberry32: a well-known seedable PRNG. Returns a function that yields a
// uniform float in [0, 1) each call — deterministic given the seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pathRng(masterSeed, path) {
  return mulberry32(fnv1a(`${masterSeed}|${path}`));
}

export function rollDiceWith(rng, expr) {
  const s = String(expr).trim();
  if (/^-?\d+$/.test(s)) return parseInt(s, 10);
  const m = s.match(/^(\d+)?d(\d+)(?:\s*\+\s*(\d+))?$/i);
  if (!m) throw new Error(`Bad dice expression: ${expr}`);
  const count = parseInt(m[1] ?? "1", 10);
  const sides = parseInt(m[2], 10);
  const mod = parseInt(m[3] ?? "0", 10);
  let total = mod;
  for (let i = 0; i < count; i++) total += 1 + Math.floor(rng() * sides);
  return total;
}

export function lookup(table, value) {
  return table.rows.find((r) => value >= r.min && value <= r.max);
}

// Returns [min, max] of the values a dice expression can produce.
export function diceRange(expr) {
  const s = String(expr).trim();
  if (/^-?\d+$/.test(s)) {
    const v = parseInt(s, 10);
    return [v, v];
  }
  const m = s.match(/^(\d+)?d(\d+)(?:\s*\+\s*(\d+))?$/i);
  if (!m) throw new Error(`Bad dice expression: ${expr}`);
  const count = parseInt(m[1] ?? "1", 10);
  const sides = parseInt(m[2], 10);
  const mod = parseInt(m[3] ?? "0", 10);
  return [count + mod, count * sides + mod];
}

// Builds a synthetic "table" with one row per integer in [min, max]. Used for
// rolls that produce a number (number of siblings, number of life events) so
// the same clickable-row UI can render them. Cached so callers get the same
// table object for the same range — that keeps key-map caching valid.
const numberTableCache = new Map();
export function getNumberTable(min, max) {
  const k = `${min}|${max}`;
  let t = numberTableCache.get(k);
  if (t) return t;
  const rows = [];
  for (let v = min; v <= max; v++) rows.push({ min: v, max: v, result: String(v) });
  t = { dice: max > min ? `d${max - min + 1}` : "1", rows };
  numberTableCache.set(k, t);
  return t;
}

// =============================================================================
// Seed encoding (base64url of 4-byte big-endian uint32)
// =============================================================================

export function encodeSeed(seed) {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, seed >>> 0, false);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSeed(str) {
  if (!str) return null;
  let s = str.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  let binary;
  try { binary = atob(s); } catch { return null; }
  if (binary.length !== 4) return null;
  const bytes = new Uint8Array(4);
  for (let i = 0; i < 4; i++) bytes[i] = binary.charCodeAt(i);
  return new DataView(bytes.buffer).getUint32(0, false) >>> 0;
}

// =============================================================================
// Row keys: short URL-safe slugs for override values
// =============================================================================

const STRIP_START = new Set(["you", "i", "the", "a", "an", "my", "your"]);

// Turn a row's result string into a slug. Greedily extends one word at a time
// until unique within the table. Falls back to `r{index}` if no short unique
// slug works. Embedded hyphens (e.g. "Half-elf") are preserved so they stay
// one word — splitting on `-` would clash "Half-elf" with "Half-orc".
export function autoKey(result, taken, index) {
  const words = String(result)
    .toLowerCase()
    .replace(/'/g, "")
    .split(/[^a-z0-9-]+/)
    .map((w) => w.replace(/^-+|-+$/g, "").replace(/-+/g, "-"))
    .filter(Boolean);
  while (words.length > 1 && STRIP_START.has(words[0])) words.shift();
  if (words.length === 0) return `r${index}`;
  let acc = "";
  for (const word of words) {
    const next = acc ? `${acc}-${word}` : word;
    if (next.length > 22) break;
    if (!taken.has(next)) return next;
    acc = next;
  }
  return acc ? `${acc}-${index}` : `r${index}`;
}

const keyMapCache = new WeakMap();

export function getKeyMap(table) {
  let m = keyMapCache.get(table);
  if (m) return m;
  m = { byKey: new Map(), byRow: new WeakMap() };
  const taken = new Set();
  table.rows.forEach((row, i) => {
    let key = row.key && !taken.has(row.key) ? row.key : autoKey(row.result, taken, i);
    taken.add(key);
    m.byKey.set(key, row);
    m.byRow.set(row, key);
  });
  keyMapCache.set(table, m);
  return m;
}

export function rowKey(table, row) { return getKeyMap(table).byRow.get(row); }
export function rowByKey(table, key) { return getKeyMap(table).byKey.get(key); }

// =============================================================================
// Generation context and generators
// =============================================================================

export class Ctx {
  constructor(seed, overrides) {
    this.seed = seed;
    this.overrides = overrides;
  }
  rng(path) { return pathRng(this.seed, path); }
  rollDice(path, expr) { return rollDiceWith(this.rng(path), expr); }
  rollOn(path, table) {
    const v = rollDiceWith(this.rng(path), table.dice);
    const naturalRow = lookup(table, v);
    const override = this.overrides.get(path);
    if (override !== undefined) {
      const row = rowByKey(table, override);
      if (row) return { row, naturalRow, overridden: true };
    }
    return { row: naturalRow, naturalRow, overridden: false };
  }
  rollWithModifier(path, modifier, table) {
    const v = rollDiceWith(this.rng(path), table.dice) + modifier;
    const naturalRow = lookup(table, v);
    const override = this.overrides.get(path);
    if (override !== undefined) {
      const row = rowByKey(table, override);
      if (row) return { row, naturalRow, overridden: true };
    }
    return { row: naturalRow, naturalRow, overridden: false };
  }

  // Roll a number from a dice expression and return it wrapped in the same
  // shape as rollOn, against a synthetic per-range table. `table` is included
  // in the return because the renderer needs it to enumerate options.
  rollNumber(path, expr) {
    const [lo, hi] = diceRange(expr);
    const table = getNumberTable(lo, hi);
    const v = rollDiceWith(this.rng(path), expr);
    const naturalRow = lookup(table, v);
    const override = this.overrides.get(path);
    if (override !== undefined) {
      const row = rowByKey(table, override);
      if (row) return { row, naturalRow, overridden: true, table };
    }
    return { row: naturalRow, naturalRow, overridden: false, table };
  }
}

// Synthetic table: pick uniformly from the 13 PHB backgrounds.
export const BACKGROUND_PICKER = {
  dice: `d${Object.keys(T.BACKGROUNDS).length}`,
  rows: Object.keys(T.BACKGROUNDS).map((name, i) => ({
    min: i + 1, max: i + 1, result: name,
  })),
};

export const EVENT_DETAIL_TABLE = {
  TRAGEDY:      T.TRAGEDIES,
  BOON:         T.BOONS,
  ADVENTURE:    T.ADVENTURES,
  SUPERNATURAL: T.SUPERNATURAL_EVENTS,
  WAR:          T.WAR,
  ARCANE:       T.ARCANE_MATTERS,
  WEIRD:        T.WEIRD_STUFF,
};

function rollOccupation(ctx, path) {
  const occ = ctx.rollOn(path, T.OCCUPATION);
  if (occ.row.tag === "ROLL_CLASS") {
    occ.cascade = ctx.rollOn(`${path}.class`, T.CLASS);
  }
  return occ;
}

function rollStatus(ctx, path) {
  const st = ctx.rollOn(path, T.STATUS);
  if (st.row.tag === "CAUSE_OF_DEATH") {
    st.cascade = ctx.rollOn(`${path}.cause_of_death`, T.CAUSE_OF_DEATH);
  }
  return st;
}

function rollPerson(ctx, basePath, { withRaceAndAlignment = false } = {}) {
  const p = {
    occupation: rollOccupation(ctx, `${basePath}.occupation`),
    relationship: ctx.rollOn(`${basePath}.relationship`, T.RELATIONSHIP),
    status: rollStatus(ctx, `${basePath}.status`),
  };
  if (withRaceAndAlignment) {
    p.race = ctx.rollOn(`${basePath}.race`, T.RACE);
    p.alignment = ctx.rollOn(`${basePath}.alignment`, T.ALIGNMENT);
  }
  return p;
}

function rollParents(ctx, race) {
  const known = ctx.rollOn("parents.known", T.PARENTS);
  const parents = { known };
  if (known.row.min === 96) return parents; // "You do not know..."

  const heritageTable =
    race === "Half-elf"  ? T.HALF_ELF_PARENTS  :
    race === "Half-orc"  ? T.HALF_ORC_PARENTS  :
    race === "Tiefling"  ? T.TIEFLING_PARENTS  : null;
  if (heritageTable) {
    parents.heritage = { table: heritageTable, ...ctx.rollOn("parents.heritage", heritageTable) };
  }

  parents.mother = rollPerson(ctx, "parents.mother");
  parents.father = rollPerson(ctx, "parents.father");
  return parents;
}

function rollSiblings(ctx, race) {
  const penalty = race === "Dwarf" || race === "Elf" ? -2 : 0;
  const naturalRaw = ctx.rollDice("sibling_count", "d10") + penalty;
  const naturalCountRow = lookup(T.NUMBER_OF_SIBLINGS, naturalRaw);

  let countRow = naturalCountRow;
  let overridden = false;
  const override = ctx.overrides.get("sibling_count");
  if (override !== undefined) {
    const r = rowByKey(T.NUMBER_OF_SIBLINGS, override);
    if (r) { countRow = r; overridden = true; }
  }

  // The actual count within the band. Modeled as a number-table roll so it
  // becomes clickable in the UI; the user can pick any value in the band's
  // range. "None" → the synthetic table has a single "0" row.
  const actualCount = ctx.rollNumber("sibling_count.actual", countRow.count ?? "0");
  const count = parseInt(actualCount.row.result, 10);

  const siblings = [];
  for (let i = 0; i < count; i++) {
    const p = `sibling.${i}`;
    siblings.push({
      birthOrder: ctx.rollOn(`${p}.birth_order`, T.BIRTH_ORDER),
      ...rollPerson(ctx, p),
    });
  }
  return { row: countRow, naturalRow: naturalCountRow, overridden, count, actualCount, siblings };
}

function rollAbsentParent(ctx, path) {
  const fate = ctx.rollOn(path, T.ABSENT_PARENT);
  if (fate.row.min === 1) {
    fate.cascade = ctx.rollOn(`${path}.cause_of_death`, T.CAUSE_OF_DEATH);
  }
  return fate;
}

function rollFamily(ctx, parents) {
  const raisedBy = ctx.rollOn("family.raised_by", T.FAMILY);
  const result = raisedBy.row.result;
  const fatherIn = /mother and father|single father|stepfather/i.test(result);
  const motherIn = /mother and father|single mother|stepmother/i.test(result);
  const absent = {};
  if (parents.known.row.min !== 96) {
    if (!fatherIn) absent.father = rollAbsentParent(ctx, "family.absent_father");
    if (!motherIn) absent.mother = rollAbsentParent(ctx, "family.absent_mother");
  }
  const lifestyle = ctx.rollOn("family.lifestyle", T.FAMILY_LIFESTYLE);
  const home = ctx.rollWithModifier("family.home", lifestyle.row.modifier, T.CHILDHOOD_HOME);
  const memories = ctx.rollOn("family.memories", T.CHILDHOOD_MEMORIES);
  return { raisedBy, absent, lifestyle, home, memories };
}

function rollBackground(ctx) {
  const pick = ctx.rollOn("background.name", BACKGROUND_PICKER);
  const table = T.BACKGROUNDS[pick.row.result];
  const reason = ctx.rollOn("background.reason", table);
  return { pick, table, reason };
}

function rollClass(ctx) {
  const pick = ctx.rollOn("class.name", T.CLASS);
  const table = T.CLASS_TRAINING[pick.row.result];
  const reason = ctx.rollOn("class.reason", table);
  return { pick, table, reason };
}

function rollLifeEvent(ctx, i) {
  const path = `event.${i}`;
  const kind = ctx.rollOn(`${path}.kind`, T.LIFE_EVENTS);
  const event = { path, kind };
  const tag = kind.row.tag;

  if (EVENT_DETAIL_TABLE[tag]) {
    event.detail = ctx.rollOn(`${path}.detail`, EVENT_DETAIL_TABLE[tag]);
    if (event.detail.row.tag === "CAUSE_OF_DEATH") {
      event.detail.cascade = ctx.rollOn(`${path}.detail.cause_of_death`, T.CAUSE_OF_DEATH);
    }
  } else if (tag === "CRIME") {
    event.crime = ctx.rollOn(`${path}.crime`, T.CRIME);
    event.punishment = ctx.rollOn(`${path}.punishment`, T.PUNISHMENT);
  } else if (tag === "EXTRA_GP") {
    event.extraGp = ctx.rollDice(`${path}.extra_gp`, "2d6");
  } else if (tag === "ENEMY_ADVENTURER" || tag === "FRIEND_ADVENTURER" || tag === "MET_SOMEONE") {
    event.person = rollPerson(ctx, `${path}.person`, { withRaceAndAlignment: true });
  }
  return event;
}

function rollLifeEvents(ctx) {
  const age = ctx.rollOn("events.age", T.LIFE_EVENTS_BY_AGE);
  const actualCount = ctx.rollNumber("events.count", age.row.count);
  const count = parseInt(actualCount.row.result, 10);
  const events = [];
  for (let i = 0; i < count; i++) events.push(rollLifeEvent(ctx, i));
  return { age, count, actualCount, events };
}

// Pure function: same (seed, overrides) → identical output.
export function generateCharacter(seed, overrides) {
  const ctx = new Ctx(seed, overrides);
  const race = ctx.rollOn("race", T.RACE);
  const parents = rollParents(ctx, race.row.result);
  const birthplace = ctx.rollOn("birthplace", T.BIRTHPLACE);
  const siblings = rollSiblings(ctx, race.row.result);
  const family = rollFamily(ctx, parents);
  const background = rollBackground(ctx);
  const klass = rollClass(ctx);
  const lifeEvents = rollLifeEvents(ctx);
  return { race, parents, birthplace, siblings, family, background, class: klass, lifeEvents };
}
