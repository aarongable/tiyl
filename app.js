// DOM and URL-state shell for "This Is Your Life".
//
// All generation logic lives in core.js — this file binds that logic to the
// page: reads/writes URL state, builds the DOM, wires up event handlers.

import * as T from "./tables.js";
import {
  encodeSeed, decodeSeed, rowKey,
  generateCharacter, BACKGROUND_PICKER, EVENT_DETAIL_TABLE,
} from "./core.js";

// =============================================================================
// State (seed + overrides) and URL persistence
// =============================================================================

const state = {
  seed: 0,
  overrides: new Map(), // path -> row key
};

function newSeed() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

function loadState() {
  const params = new URLSearchParams(window.location.search);
  state.seed = decodeSeed(params.get("id")) ?? newSeed();
  state.overrides.clear();
  for (const [k, v] of params.entries()) {
    if (k.startsWith("o.")) state.overrides.set(k.slice(2), v);
  }
}

// `push: true` adds a new entry to the browser's session history so back/
// forward navigates through choices. `push: false` (the default) replaces
// the current entry — used for initial load.
function saveState({ push = false } = {}) {
  const params = new URLSearchParams();
  params.set("id", encodeSeed(state.seed));
  for (const [path, value] of state.overrides) {
    params.set("o." + path, value);
  }
  const url = "?" + params.toString();
  if (push) history.pushState(null, "", url);
  else history.replaceState(null, "", url);
}

function setOverride(path, key) {
  if (state.overrides.get(path) === key) {
    render({ animate: false }); // still re-render to close the popover
    return;
  }
  state.overrides.set(path, key);
  saveState({ push: true });
  render({ animate: false });
}

function clearOverride(path) {
  if (!state.overrides.has(path)) {
    render({ animate: false });
    return;
  }
  state.overrides.delete(path);
  saveState({ push: true });
  render({ animate: false });
}

// =============================================================================
// Rendering
// =============================================================================

function el(tag, opts = {}, ...children) {
  const node = document.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.text !== undefined) node.textContent = opts.text;
  for (const child of children) {
    if (child == null) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

// Builds a clickable <details> for one rolled value.
//
//   rolled: { row, naturalRow } — `row` is what's currently displayed,
//           `naturalRow` is what the dice would say without an override.
//           Picking the natural row clears the override instead of setting it.
function rollSpan(path, table, rolled, opts = {}) {
  const det = el("details", { class: "roll" });
  det.dataset.path = path;
  const overridden = state.overrides.has(path);
  if (overridden) det.classList.add("is-overridden");

  const label = (r) => (opts.label ? opts.label(r) : r.result);
  const summaryText = opts.lowercase ? label(rolled.row).toLowerCase() : label(rolled.row);
  det.append(el("summary", { class: "roll-summary", text: summaryText }));

  const optsPanel = el("div", { class: "roll-options" });
  const list = el("ul", { class: "roll-option-list" });
  for (const r of table.rows) {
    const btn = el("button", { class: "roll-option", text: label(r) });
    btn.type = "button";
    if (r === rolled.row) {
      btn.classList.add("is-current");
      btn.setAttribute("aria-current", "true");
    }
    // Only badge the natural row when it's not also the current row —
    // otherwise the "(rolled)" mark just duplicates the current marker.
    if (r === rolled.naturalRow && r !== rolled.row) {
      btn.classList.add("is-natural");
    }
    btn.addEventListener("click", () => {
      if (r === rolled.naturalRow) clearOverride(path);
      else setOverride(path, rowKey(table, r));
    });
    list.append(el("li", {}, btn));
  }
  optsPanel.append(list);

  if (overridden) {
    const restore = el("button", { class: "roll-restore", text: "↻ Restore the original roll" });
    restore.type = "button";
    restore.addEventListener("click", () => clearOverride(path));
    optsPanel.append(restore);
  }
  det.append(optsPanel);
  return det;
}

function rollRow(term, path, table, rolled, opts) {
  return el("div", { class: "row" },
    el("dt", { class: "row-term", text: term }),
    el("dd", { class: "row-value" }, rollSpan(path, table, rolled, opts)),
  );
}

const labels = {
  lifestyle: (r) => `${r.result} (${r.modifier > 0 ? "+" : ""}${r.modifier})`,
  ageBand: (r) => r.age,
};

function section(title, ...children) {
  return el("section", { class: "card" },
    typeof title === "string"
      ? el("h3", { class: "section-title", text: title })
      : title,
    ...children,
  );
}

// In-session tracking of which person cards are collapsed. Keyed by basePath
// (e.g. "parents.mother", "sibling.2", "event.4.person") so the state
// survives a re-render. Not persisted across page loads — that would bloat
// the URL and the page is fast to reopen anyway.
const collapsedPersons = new Set();

function renderPerson(basePath, person, title) {
  const card = el("details", { class: "person" });
  card.open = !collapsedPersons.has(basePath);
  card.dataset.path = basePath;
  card.addEventListener("toggle", () => {
    if (card.open) collapsedPersons.delete(basePath);
    else collapsedPersons.add(basePath);
  });

  card.append(el("summary", { class: "person-title", text: title }));

  const dl = el("dl", { class: "person-fields" });
  if (person.race) {
    dl.append(rollRow("Race", `${basePath}.race`, T.RACE, person.race));
  }
  if (person.birthOrder) {
    dl.append(rollRow("Birth order", `${basePath}.birth_order`, T.BIRTH_ORDER, person.birthOrder));
  }
  dl.append(rollRow("Occupation", `${basePath}.occupation`, T.OCCUPATION, person.occupation));
  if (person.occupation.cascade) {
    dl.append(rollRow("As a", `${basePath}.occupation.class`, T.CLASS, person.occupation.cascade));
  }
  if (person.alignment) {
    dl.append(rollRow("Alignment", `${basePath}.alignment`, T.ALIGNMENT, person.alignment));
  }
  dl.append(rollRow("Attitude toward you", `${basePath}.relationship`, T.RELATIONSHIP, person.relationship));
  dl.append(rollRow("Status", `${basePath}.status`, T.STATUS, person.status));
  if (person.status.cascade) {
    dl.append(rollRow("Cause of death", `${basePath}.status.cause_of_death`, T.CAUSE_OF_DEATH, person.status.cascade));
  }
  card.append(dl);
  return card;
}

function renderSummary(c) {
  const race = c.race.row.result.toLowerCase();
  const klass = c.class.pick.row.result.toLowerCase();
  const article = /^[aeiou]/i.test(race) ? "An" : "A";
  return el("header", { class: "summary" },
    el("h2", { class: "summary-title", text: `${article} ${race} ${klass}` }),
    el("p", { class: "summary-tag",
      text: `${c.background.pick.row.result} background · raised ${c.family.lifestyle.row.result.toLowerCase()}` }),
  );
}

function renderOrigins(c) {
  const dl = el("dl", { class: "facts" });
  dl.append(rollRow("Heritage", "race", T.RACE, c.race));
  dl.append(rollRow("Parents", "parents.known", T.PARENTS, c.parents.known));
  if (c.parents.heritage) {
    dl.append(rollRow("Parentage", "parents.heritage", c.parents.heritage.table, c.parents.heritage));
  }
  dl.append(rollRow("Birthplace", "birthplace", T.BIRTHPLACE, c.birthplace));

  const card = section("Origins", dl);
  // Parent sub-cards live alongside (not inside) the facts dl so they share
  // styling with sibling and adventurer cards.
  if (c.parents.mother) {
    card.append(
      renderPerson("parents.mother", c.parents.mother, "Mother"),
      renderPerson("parents.father", c.parents.father, "Father"),
    );
  }
  return card;
}

function renderSiblings(c) {
  const dl = el("dl", { class: "facts" });
  // "Number of siblings: 4 (1d4+1)" — count and band are both clickable.
  // When the band is "None" the count is trivially 0, so just show the band.
  const valueCell = el("dd", { class: "row-value" });
  if (c.siblings.count > 0) {
    valueCell.append(
      rollSpan("sibling_count.actual", c.siblings.actualCount.table, c.siblings.actualCount),
      " (",
      rollSpan("sibling_count", T.NUMBER_OF_SIBLINGS, c.siblings),
      ")",
    );
  } else {
    valueCell.append(rollSpan("sibling_count", T.NUMBER_OF_SIBLINGS, c.siblings));
  }
  dl.append(el("div", { class: "row" },
    el("dt", { class: "row-term", text: "Number of siblings" }),
    valueCell,
  ));
  const card = section(c.siblings.count === 1 ? "Sibling" : "Siblings", dl);
  if (c.siblings.count === 0) {
    card.append(el("p", { class: "empty", text: "You are an only child." }));
  } else {
    const list = el("ol", { class: "siblings" });
    c.siblings.siblings.forEach((s, i) => {
      list.append(el("li", {}, renderPerson(`sibling.${i}`, s, `Sibling ${i + 1}`)));
    });
    card.append(list);
  }
  return card;
}

function renderFamily(c) {
  const dl = el("dl", { class: "facts" });
  dl.append(rollRow("Raised by", "family.raised_by", T.FAMILY, c.family.raisedBy));
  if (c.family.absent.father) {
    dl.append(rollRow("Absent father", "family.absent_father", T.ABSENT_PARENT, c.family.absent.father));
    if (c.family.absent.father.cascade) {
      dl.append(rollRow("Cause of death", "family.absent_father.cause_of_death",
        T.CAUSE_OF_DEATH, c.family.absent.father.cascade));
    }
  }
  if (c.family.absent.mother) {
    dl.append(rollRow("Absent mother", "family.absent_mother", T.ABSENT_PARENT, c.family.absent.mother));
    if (c.family.absent.mother.cascade) {
      dl.append(rollRow("Cause of death", "family.absent_mother.cause_of_death",
        T.CAUSE_OF_DEATH, c.family.absent.mother.cascade));
    }
  }
  dl.append(rollRow("Lifestyle", "family.lifestyle", T.FAMILY_LIFESTYLE,
    c.family.lifestyle, { label: labels.lifestyle }));
  dl.append(rollRow("Childhood home", "family.home", T.CHILDHOOD_HOME, c.family.home));
  dl.append(rollRow("Childhood memories", "family.memories", T.CHILDHOOD_MEMORIES, c.family.memories));
  return section("Friends & Family", dl);
}

function renderBackground(c) {
  const title = el("h3", { class: "section-title" },
    "Background: ",
    rollSpan("background.name", BACKGROUND_PICKER, c.background.pick),
  );
  return section(title,
    el("p", { class: "prompt", text: c.background.table.prompt }),
    el("p", { class: "reason" },
      rollSpan("background.reason", c.background.table, c.background.reason),
    ),
  );
}

function renderClass(c) {
  const title = el("h3", { class: "section-title" },
    "Class: ",
    rollSpan("class.name", T.CLASS, c.class.pick),
  );
  return section(title,
    el("p", { class: "prompt", text: c.class.table.prompt }),
    el("p", { class: "reason" },
      rollSpan("class.reason", c.class.table, c.class.reason),
    ),
  );
}

function renderLifeEvents(c) {
  const intro = el("p", { class: "events-intro" });
  const eventWord = c.lifeEvents.count === 1 ? "event" : "events";
  intro.append(
    "You are ",
    rollSpan("events.age", T.LIFE_EVENTS_BY_AGE, c.lifeEvents.age, { label: labels.ageBand }),
    " old, with ",
    rollSpan("events.count", c.lifeEvents.actualCount.table, c.lifeEvents.actualCount),
    ` significant ${eventWord} in your past.`,
  );

  const list = el("ol", { class: "events" });
  for (const ev of c.lifeEvents.events) {
    const li = el("li", { class: "event" });
    li.append(el("p", { class: "event-headline" },
      rollSpan(`${ev.path}.kind`, T.LIFE_EVENTS, ev.kind),
    ));

    const tag = ev.kind.row.tag;
    const detailTable = EVENT_DETAIL_TABLE[tag];
    if (detailTable && ev.detail) {
      li.append(el("p", { class: "event-detail" },
        rollSpan(`${ev.path}.detail`, detailTable, ev.detail),
      ));
      if (ev.detail.cascade) {
        li.append(el("p", { class: "event-detail" },
          "Cause of death: ",
          rollSpan(`${ev.path}.detail.cause_of_death`, T.CAUSE_OF_DEATH, ev.detail.cascade, { lowercase: true }),
          ".",
        ));
      }
    }
    if (ev.crime) {
      li.append(el("p", { class: "event-detail" },
        "The crime was ",
        rollSpan(`${ev.path}.crime`, T.CRIME, ev.crime, { lowercase: true }),
        ".",
      ));
      li.append(el("p", { class: "event-detail" },
        rollSpan(`${ev.path}.punishment`, T.PUNISHMENT, ev.punishment),
      ));
    }
    if (ev.extraGp !== undefined) {
      li.append(el("p", { class: "event-detail", text: `You start the game with an extra ${ev.extraGp} gp.` }));
    }
    if (ev.person) {
      const adventurerTitle = {
        ENEMY_ADVENTURER:  "Your enemy",
        FRIEND_ADVENTURER: "Your friend",
        MET_SOMEONE:       "The person you met",
      }[tag] ?? "Adventurer";
      li.append(renderPerson(`${ev.path}.person`, ev.person, adventurerTitle));
    }
    list.append(li);
  }
  return section("Life Events", intro, list);
}

function renderCharacter(c) {
  return [
    renderSummary(c),
    renderOrigins(c),
    renderSiblings(c),
    renderFamily(c),
    renderBackground(c),
    renderClass(c),
    renderLifeEvents(c),
  ];
}

// =============================================================================
// Render orchestration + animation
// =============================================================================

let animationTimer = null;

function render({ animate }) {
  const c = generateCharacter(state.seed, state.overrides);
  const article = document.getElementById("character");

  if (animationTimer) { clearTimeout(animationTimer); animationTimer = null; }
  article.classList.remove("animate");

  const children = renderCharacter(c);
  children.forEach((node, i) => node.style.setProperty("--i", i));
  article.replaceChildren(...children);

  if (animate) {
    // Force a layout flush so the next class addition starts a new
    // animation pass (otherwise the browser may collapse remove+add).
    void article.offsetWidth;
    article.classList.add("animate");
    const totalMs = 180 * children.length + 600;
    animationTimer = setTimeout(() => {
      article.classList.remove("animate");
      animationTimer = null;
    }, totalMs);
  }
}

document.addEventListener("click", (e) => {
  for (const det of document.querySelectorAll("details.roll[open]")) {
    if (!det.contains(e.target)) det.open = false;
  }
});

// Back/forward through history. The browser updates the URL; we just re-read
// state from it and re-render.
window.addEventListener("popstate", () => {
  loadState();
  render({ animate: false });
});

// =============================================================================
// Wire-up
// =============================================================================

document.getElementById("reroll").addEventListener("click", () => {
  state.seed = newSeed();
  state.overrides.clear();
  saveState({ push: true });
  render({ animate: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Share — copies the current URL (seed + overrides) to the clipboard.
// navigator.clipboard requires a secure context (https or localhost); the
// legacy textarea+execCommand path is the fallback for file:// or plain
// http hosts.
async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch { /* fall through */ }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  document.body.removeChild(ta);
  return ok;
}

let shareResetTimer = null;
document.getElementById("share").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const ok = await copyToClipboard(window.location.href);
  if (shareResetTimer) clearTimeout(shareResetTimer);
  btn.textContent = ok ? "Copied!" : "Copy failed";
  btn.classList.toggle("is-success", ok);
  btn.classList.toggle("is-error", !ok);
  shareResetTimer = setTimeout(() => {
    btn.textContent = "Share";
    btn.classList.remove("is-success", "is-error");
    shareResetTimer = null;
  }, 1600);
});

loadState();
saveState(); // ensure ?id=... is in the URL even on a fresh load
render({ animate: true });
