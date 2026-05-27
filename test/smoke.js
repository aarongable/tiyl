// Smoke tests for the pure-logic core. Run from the repo root with:
//
//   node test/smoke.js
//
// Imports the real implementation — no re-implementation here, so when the
// generator changes, these tests track it.

import * as T from "../tables.js";
import {
  encodeSeed, decodeSeed,
  autoKey, getKeyMap, rowKey, rowByKey,
  diceRange, getNumberTable,
  Ctx, generateCharacter,
} from "../core.js";

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) pass++;
  else { fail++; console.error("FAIL:", name); }
}

// ---------------------------------------------------------------------------
// Seed encoding
// ---------------------------------------------------------------------------

for (const seed of [0, 1, 0xFFFFFFFF, 0xDEADBEEF, 12345, 999999999]) {
  const enc = encodeSeed(seed);
  ok(decodeSeed(enc) === seed,       `seed roundtrip ${seed}`);
  ok(enc.length === 6,               `encoded ${seed} is 6 chars (got "${enc}")`);
  ok(/^[A-Za-z0-9_-]+$/.test(enc),   `encoded ${seed} is URL-safe ("${enc}")`);
}

ok(decodeSeed(null) === null,        "decode null → null");
ok(decodeSeed("") === null,          "decode empty → null");
ok(decodeSeed("not!valid") === null, "decode invalid → null");
ok(decodeSeed("AAA") === null,       "decode wrong length → null");

// ---------------------------------------------------------------------------
// Row keys
// ---------------------------------------------------------------------------

const ALL_TABLES = [
  T.RACE, T.PARENTS, T.HALF_ELF_PARENTS, T.HALF_ORC_PARENTS, T.TIEFLING_PARENTS,
  T.BIRTHPLACE, T.NUMBER_OF_SIBLINGS, T.BIRTH_ORDER, T.FAMILY, T.ABSENT_PARENT,
  T.FAMILY_LIFESTYLE, T.CHILDHOOD_HOME, T.CHILDHOOD_MEMORIES,
  T.LIFE_EVENTS_BY_AGE, T.LIFE_EVENTS, T.ADVENTURES, T.ARCANE_MATTERS, T.BOONS,
  T.CRIME, T.PUNISHMENT, T.SUPERNATURAL_EVENTS, T.TRAGEDIES, T.WAR, T.WEIRD_STUFF,
  T.ALIGNMENT, T.CAUSE_OF_DEATH, T.CLASS, T.OCCUPATION, T.RELATIONSHIP, T.STATUS,
  ...Object.values(T.BACKGROUNDS), ...Object.values(T.CLASS_TRAINING),
];

for (const t of ALL_TABLES) {
  const m = getKeyMap(t);
  ok(m.byKey.size === t.rows.length, `unique keys for ${t.rows.length}-row table`);
  for (const k of m.byKey.keys()) {
    ok(/^[a-z0-9-]+$/i.test(k), `key "${k}" is URL-safe`);
    ok(k.length <= 26,          `key "${k}" is short`);
  }
  // rowKey/rowByKey should be inverses.
  for (const row of t.rows) {
    const k = rowKey(t, row);
    ok(rowByKey(t, k) === row, `rowKey/rowByKey round-trip for "${row.result}"`);
  }
}

ok(rowByKey(T.PARENTS, "yes") !== undefined, "PARENTS has explicit 'yes'");
ok(rowByKey(T.PARENTS, "no") !== undefined,  "PARENTS has explicit 'no'");
ok(rowByKey(T.RACE, "human") !== undefined,  "RACE has 'human'");
ok(rowByKey(T.RACE, "half-elf") !== undefined, "RACE has 'half-elf' (embedded hyphen survives)");
ok(rowByKey(T.RACE, "half-orc") !== undefined, "RACE has 'half-orc'");

// ---------------------------------------------------------------------------
// Deterministic generation
// ---------------------------------------------------------------------------

function serialize(c) {
  // Strip table-object back-references (cycles), keep the row.result and
  // shape we care about for equality.
  return JSON.stringify(c, (k, v) => {
    if (k === "table") return undefined;          // heritage.table, background.table, class.table
    if (v instanceof Map) return Object.fromEntries(v);
    return v;
  });
}

const a = generateCharacter(123456, new Map());
const b = generateCharacter(123456, new Map());
ok(serialize(a) === serialize(b), "same seed → identical output");

const c = generateCharacter(987654, new Map());
ok(serialize(a) !== serialize(c), "different seed → different output");

// Override applies.
const d = generateCharacter(123456, new Map([["race", "dwarf"]]));
ok(d.race.row.result === "Dwarf", "race override applies");
ok(d.race.overridden === true,    "race override flagged as overridden");

// Race override doesn't perturb unrelated rolls — sibling.0.* rolls should
// be identical to a generation with race forced to a different value, since
// their PRNG seeds are path-keyed.
const e = generateCharacter(123456, new Map([["race", "human"]]));
if (d.siblings.count > 0 && e.siblings.count > 0) {
  const dOcc = d.siblings.siblings[0].occupation.row.result;
  const eOcc = e.siblings.siblings[0].occupation.row.result;
  ok(dOcc === eOcc, `sibling.0.occupation stable across race override (${dOcc} vs ${eOcc})`);
}

// Sibling count override forces the band. The override value is the row's
// slug key — for "1d8+3" that comes out as "1d8" (first word alone is unique).
const sibKey = rowKey(T.NUMBER_OF_SIBLINGS, T.NUMBER_OF_SIBLINGS.rows.find(r => r.result === "1d8+3"));
const f = generateCharacter(111, new Map([["sibling_count", sibKey]]));
ok(f.siblings.row.result === "1d8+3", `sibling count override (key='${sibKey}') set band to 1d8+3 (got ${f.siblings.row.result})`);
ok(f.siblings.count >= 4 && f.siblings.count <= 11,
   `sibling count within band (got ${f.siblings.count})`);

// naturalRow is always populated alongside row, even when not overridden.
const g = generateCharacter(42, new Map());
ok(g.race.naturalRow === g.race.row,
   "with no override, naturalRow === row");

// When overridden, naturalRow is whatever the dice would have rolled (not
// guaranteed different, but we can at least check it's set).
const h = generateCharacter(42, new Map([["race", "tiefling"]]));
ok(h.race.naturalRow !== undefined && h.race.row.result === "Tiefling",
   "with override, both row and naturalRow are set");

// ---------------------------------------------------------------------------
// Number-table clickables (sibling count, life events count)
// ---------------------------------------------------------------------------

// diceRange covers the expressions we actually use.
for (const [expr, expected] of [
  ["1", [1, 1]],
  ["0", [0, 0]],
  ["d6", [1, 6]],
  ["1d3", [1, 3]],
  ["1d4+1", [2, 5]],
  ["1d6+2", [3, 8]],
  ["1d8+3", [4, 11]],
  ["2d6", [2, 12]],
  ["3d6", [3, 18]],
  ["3d4", [3, 12]],
  ["d10", [1, 10]],
  ["d12", [1, 12]],
]) {
  const [lo, hi] = diceRange(expr);
  ok(lo === expected[0] && hi === expected[1],
     `diceRange(${expr}) = [${lo}, ${hi}] (expected [${expected[0]}, ${expected[1]}])`);
}

// getNumberTable returns the same object for the same range — required for
// the key-map WeakMap cache to be effective.
ok(getNumberTable(1, 3) === getNumberTable(1, 3), "getNumberTable is singleton per range");
ok(getNumberTable(1, 3) !== getNumberTable(1, 4), "different ranges give different tables");
const nt = getNumberTable(2, 5);
ok(nt.rows.length === 4, "getNumberTable(2,5) has 4 rows");
ok(nt.rows[0].result === "2" && nt.rows[3].result === "5", "number-table rows are stringified ints");

// Sibling count override. The override value is the row key, which for a
// number table is just the number as a string.
const sibK = (n) => rowKey(getNumberTable(2, 5), getNumberTable(2, 5).rows[n - 2]);
const ssBand = rowKey(T.NUMBER_OF_SIBLINGS, T.NUMBER_OF_SIBLINGS.rows.find(r => r.result === "1d4+1"));
const overrides = new Map([
  ["sibling_count", ssBand],
  ["sibling_count.actual", sibK(4)], // force count = 4 (key "4")
]);
const ss = generateCharacter(7777, overrides);
ok(ss.siblings.count === 4, `sibling count override = 4 (got ${ss.siblings.count})`);
ok(ss.siblings.siblings.length === 4, "sibling list reflects override count");
ok(ss.siblings.actualCount.row.result === "4", "actualCount row tracks override");

// Life events count override.
const le = generateCharacter(9999, new Map([
  ["events.age", rowKey(T.LIFE_EVENTS_BY_AGE, T.LIFE_EVENTS_BY_AGE.rows[1])], // "21–30 years" → 1d4
  ["events.count", "3"],
]));
ok(le.count === undefined, "lifeEvents container has no top-level count field");
ok(le.lifeEvents.count === 3, `life events count override = 3 (got ${le.lifeEvents.count})`);
ok(le.lifeEvents.events.length === 3, "events list reflects override count");

// Orphaned count override (band changed, old count no longer in range) falls
// back to natural without throwing.
const oo = generateCharacter(5555, new Map([
  ["sibling_count", rowKey(T.NUMBER_OF_SIBLINGS,
    T.NUMBER_OF_SIBLINGS.rows.find(r => r.result === "None"))],
  ["sibling_count.actual", "7"], // out of range for "None" (which is 0)
]));
ok(oo.siblings.count === 0, "orphaned count override falls back to natural (band=None → 0)");

// 1000 random seeds run without throwing.
for (let i = 0; i < 1000; i++) {
  const seed = Math.floor(Math.random() * 2 ** 32);
  try { generateCharacter(seed, new Map()); pass++; }
  catch (err) {
    fail++;
    if (fail < 5) console.error("FAIL: random seed", seed, "→", err.message);
  }
}

// ---------------------------------------------------------------------------
console.log(`\n${pass} passes, ${fail} failures`);
process.exit(fail > 0 ? 1 : 0);
