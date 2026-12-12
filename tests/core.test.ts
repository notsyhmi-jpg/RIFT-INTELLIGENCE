import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deep, aliases, lanes, search } from "../src/data/intelligence.ts";
import {
  choose,
  empty,
  fresh,
  nextSlot,
  restore,
  swap,
  togglePriority,
} from "../src/core/profile.ts";
import { analyze, advise, matchup, weights } from "../src/core/draft.ts";
import { available, build, compatible, evaluate } from "../src/core/build.ts";
import { runePlan } from "../src/core/runes.ts";
import { calculate } from "../src/core/scaling.ts";
import {
  afterResist,
  componentValue,
  cooldown,
  defaults,
  effectiveHP,
  expectedCrit,
  gain,
  growth,
  hpPortion,
  resist,
  softCap,
} from "../src/core/math.ts";
import { refresh, valid } from "../src/data/loader.ts";
import type { Dataset, Priority, Role } from "../src/data/types.ts";
const d: Dataset = JSON.parse(
  readFileSync(
    new URL("../public/riot/16.23.1/snapshot.json", import.meta.url),
    "utf8",
  ),
);
const all = Object.values(d.champions),
  ids = new Set(Object.keys(d.champions));
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-7, actual + " != " + expected);
test("bundled release has valid champion, item, rune and spell data", () =>
  assert.ok(valid(d)));
for (const [q, id] of Object.entries(aliases))
  test("case-insensitive alias " + q, () =>
    assert.equal(search(all, q.toUpperCase(), "Semua")[0].id, id),
  );
test("full roster is searchable regardless of role", () => {
  for (const c of all)
    assert.ok(search(all, c.name, "Semua").some((x) => x.id === c.id));
});
test("empty and incomplete drafts withhold a comparative verdict", () => {
  const a = analyze(choose(fresh(), 2, "TwistedFate"));
  assert.equal(a.filled, 1);
  assert.equal(a.verdict, "Belum cukup pick");
});
test("ten picks score twelve weighted categories", () => {
  const p = fresh();
  p.picks = [
    "Sett",
    "Nocturne",
    "TwistedFate",
    "MissFortune",
    "Leona",
    "Ornn",
    "Zac",
    "Viktor",
    "Xayah",
    "Lulu",
  ];
  const a = analyze(p);
  assert.equal(a.filled, 10);
  assert.equal(
    Object.values(weights).reduce((x, y) => x + y),
    100,
  );
  assert.equal(Object.keys(a.ally.scores).length, 12);
  assert.ok(a.ally.aoeCombo === false);
  assert.ok(Number.isFinite(a.gap));
});
test("selected and banned champions are mutually exclusive", () => {
  const p = choose(choose(fresh(), 2, "Viktor"), "ban", "Zed");
  assert.equal(choose(p, 3, "Viktor"), p);
  assert.equal(choose(p, 7, "Zed"), p);
  assert.equal(choose(p, "ban", "Viktor"), p);
});
test("replace, swap across teams, remove and advance to next empty slot", () => {
  let p = choose(fresh(), 2, "Viktor");
  const previous = analyze(p);
  p = choose(p, 2, "TwistedFate");
  assert.notDeepEqual(analyze(p).ally.scores, previous.ally.scores);
  assert.equal(nextSlot(p, 2), 3);
  p = swap(p, 2, 7);
  assert.equal(analyze(p).enemy.ids[0], "TwistedFate");
  assert.equal(analyze(p).ally.n, 0);
  p.picks[7] = null;
  assert.equal(analyze(p).filled, 0);
});
test("unknown intelligence excluded from scored coverage", () => {
  const a = analyze(choose(fresh(), 0, "Unknown"));
  assert.equal(a.filled, 1);
  assert.equal(a.ally.n, 0);
});
test("peel and anti-tank evaluation respond to opposing composition", () => {
  const p = choose(fresh(), 3, "Jhin"),
    before = analyze(p);
  p.picks[5] = "Ornn";
  p.picks[6] = "Zac";
  const after = analyze(p);
  assert.ok(after.ally.scores.tank < before.ally.scores.tank);
  assert.ok(after.ally.scores.peel < before.ally.scores.peel);
});
const scenarios: [string, string[], string[], string | null, RegExp][] = [
  ["TwistedFate", ["Zed", "Nocturne"], [], "Zed", /Pegang Gold Card/],
  ["TwistedFate", ["Ornn", "Rammus"], [], null, /Void Staff/],
  ["Jhin", ["Malphite", "Ornn"], [], null, /Reload/],
  ["Jhin", ["Lux", "Jinx"], [], null, /peluru keempat/],
  ["MissFortune", [], ["Amumu"], null, /Bullet Time/],
  ["Xayah", ["Vi", "Nocturne"], [], null, /Featherstorm/],
  ["Viktor", ["Xerath"], [], "Xerath", /clear dari tepi/],
  ["Sett", ["Quinn"], [], "Quinn", /kite Sett/],
];
for (const [id, e, f, l, expected] of scenarios)
  test(id + " matchup " + (e.join("/") || f.join("/")), () =>
    assert.match(matchup(id, e, f, l, d.champions).join(" "), expected),
  );
test("mastery alters rank without meta, bans and used picks excluded", () => {
  const p = fresh();
  p.role = "ADC";
  p.pool.forEach((x) => {
    if (x.id === "Xayah") x.mastery = "Main Champion";
  });
  assert.equal(advise(p, d.champions)[0].id, "Xayah");
  p.bans = ["Xayah"];
  p.picks[8] = "Jhin";
  assert.deepEqual(
    advise(p, d.champions).map((x) => x.id),
    ["MissFortune"],
  );
});
test("matchup and priorities affect build and purchase order", () => {
  const make = (e: string[], pr: Priority[] = []) =>
    build(d, "TwistedFate", pr, e, e[0], [], "Mid")!.slots.map(
      (x) => x.choice.id,
    );
  const safe = make([]),
    dive = make(["Zed"]);
  assert.notDeepEqual(safe, dive);
  assert.ok(dive.indexOf("3157") <= 2);
  assert.notDeepEqual(make([], ["Damage", "Movement Speed", "Health"]), safe);
});
test("Sett gets an explained build and rune page from both teams with zero preferences", () => {
  const foes = ["Mordekaiser", "Hecarim", "Leblanc", "Xayah", "Rakan"];
  const allies = ["LeeSin", "Locke", "Zeri", "Soraka"];
  const recommend = (team: string[], enemies: string[]) => {
    const lane = enemies[0] ?? null;
    const items = build(d, "Sett", [], enemies, lane, team, "Top")!.slots;
    const ids = items.map(s => s.choice.id);
    const runes = runePlan(d, "Sett", [], enemies, lane, "Top", ids, team)!;
    return { ids, items, runes };
  };
  const draft = recommend(allies, foes);
  assert.deepEqual(draft.ids.slice(0, 3), ["6631", "3111", "3065"]);
  assert.match(draft.items[0].reasons.join(" "), /Zeri/);
  assert.match(draft.items[1].reasons.join(" "), /Mordekaiser dan LeBlanc/);
  assert.match(draft.items[2].reasons.join(" "), /Soraka/);
  assert.equal(draft.runes.first[0].key, "Conqueror");
  assert.deepEqual(draft.runes.second.map(r => r.key), ["BonePlating", "Revitalize"]);
  const differentAllies = recommend(["Graves", "Locke", "Zeri", "Leona"], foes);
  assert.equal(differentAllies.ids[2], "3071");
  assert.equal(differentAllies.runes.second[1].key, "Overgrowth");
  const differentEnemies = recommend(allies, ["Jayce", "Vi", "Zed", "Jinx", "Braum"]);
  assert.equal(differentEnemies.ids[1], "3047");
  assert.equal(differentEnemies.runes.second[0].key, "SecondWind");
  const firstPick = recommend([], []);
  assert.equal(firstPick.ids.length, 6);
  assert.equal(firstPick.runes.first[0].key, "Conqueror");
});
for (const ps of [
  [],
  ["Damage"],
  ["Movement Speed"],
  ["Health"],
  ["Damage", "Movement Speed"],
  ["Damage", "Movement Speed", "Health"],
  ["Attack Speed", "Damage"],
] as Priority[][]) {
  test("playstyle evaluation " + (ps.join("+") || "balanced"), () => {
    const item = d.items["4629"];
    const result = evaluate(
      item,
      { id: "4629", why: "" },
      ps,
      "TwistedFate",
      [],
      null,
      [],
    );
    assert.deepEqual(
      result.fit,
      ps.filter((x) => x !== "Attack Speed"),
    );
    if (ps.length) assert.ok(result.score > 0);
    else assert.equal(result.score, 0);
  });
}
test("three-priority cap and independent profiles", () => {
  let p = fresh();
  assert.equal(togglePriority(p, "TwistedFate", "Ability Haste"), p);
  p = togglePriority(p, "Jhin", "Damage");
  assert.deepEqual(p.priorities.Jhin, ["Damage"]);
  assert.equal(p.priorities.TwistedFate.length, 3);
  p = togglePriority(p, "Jhin", "Damage");
  assert.equal(p.priorities.Jhin.length, 0);
});
test("profile refresh preserves mastery, favorites, recent, role, picks, priorities", () => {
  let p = choose(fresh(), 2, "TwistedFate");
  p = togglePriority(p, "Xayah", "Attack Speed");
  p.favorites = ["Jhin"];
  p.pool[0].mastery = "Baru belajar";
  p.compact = true;
  assert.deepEqual(restore(JSON.stringify(p), ids), p);
});
test("corrupt, obsolete and invalid profile fields recover", () => {
  assert.deepEqual(restore("{broken", ids), fresh());
  assert.deepEqual(restore('{"v":0}', ids), fresh());
  const p = restore(
    JSON.stringify({
      v: 1,
      picks: ["Zed", "Sett", "Sett", "Bad"],
      bans: ["Zed"],
      pool: [null],
      priorities: { Sett: ["fake", "Damage", "Damage"] },
    }),
    ids,
  );
  assert.deepEqual(p.picks.slice(0, 4), [null, "Sett", null, null]);
  assert.deepEqual(p.priorities.Sett, ["Damage"]);
});
test("positive/negative resistance and ordered penetration for both types", () => {
  near(afterResist(200, 100), 100);
  near(afterResist(200, -100), 300);
  near(resist(100, 0.4, 10), 50);
  near(afterResist(150, 100, 0.4, 10), 100);
  near(resist(20, 0.5, 20), 0);
  near(resist(-10, 0.5, 20), -10);
});
test("Sett weighs five-on-five setup and reducible CC separately from side lane and autos", () => {
  const allies = ["Sylas", "Lissandra", "Corki", "Renata"];
  const enemies = ["KSante", "Viego", "Yone", "Ziggs", "Leona"];
  const picks = (friends: string[], foes: string[]) =>
    build(d, "Sett", [], foes, foes[0], friends, "Top")!.slots.slice(0, 2);
  const [core, boots] = picks(allies, enemies);
  assert.equal(core.choice.id, "6631");
  assert.match(core.reasons.join(" "), /Lissandra/);
  assert.match(core.reasons.join(" "), /Corki/);
  assert.equal(boots.choice.id, "3111");
  assert.match(boots.reasons.join(" "), /stun W Viego/);
  assert.match(boots.reasons.join(" "), /Airborne.*K'Sante dan Yone/);
  const sameLane = ["KSante", "MasterYi", "Yone", "Jinx", "Alistar"];
  assert.equal(picks(allies, sameLane)[1].choice.id, "3047");
  assert.equal(picks(["Fiora", "Talon"], enemies)[0].choice.id, "3153");
  assert.equal(picks([], ["DrMundo"])[0].choice.id, "3153");
});
for (const [champ, groupedKey, exposedKey] of [
  ["TwistedFate", "Electrocute", "PhaseRush"],
  ["Viktor", "ArcaneComet", "PhaseRush"],
  ["Jhin", "DarkHarvest", "FleetFootwork"],
  ["MissFortune", "DarkHarvest", "FleetFootwork"],
  ["Xayah", "LethalTempo", "FleetFootwork"],
]) {
  test(champ + " changes item order and rune with the same lane and different team cover", () => {
    const mid = champ === "TwistedFate" || champ === "Viktor";
    const role = mid ? "Mid" : "ADC", lane = mid ? "Orianna" : "Sivir";
    const foes = ["Camille", "Nocturne", mid ? lane : "Orianna", "Sivir", "Soraka"];
    const recommend = (friends: string[]) => {
      const duo = mid ? undefined : { ally: friends[3], enemy: "Soraka" };
      const slots = build(d, champ, [], foes, lane, friends, role, duo)!.slots;
      const items = slots.map(s => s.choice.id);
      const runes = runePlan(d, champ, [], foes, lane, role, items, friends, duo)!;
      return { items, runes, reasons: slots.flatMap(s => s.reasons).join(" ") };
    };
    const grouped = recommend(["Gnar", "Amumu", "Lucian", "Braum"]);
    const exposed = recommend(["Talon", "Graves", "Ezreal", "Brand"]);
    assert.equal(grouped.runes.first[0].key, groupedKey);
    assert.equal(exposed.runes.first[0].key, exposedKey);
    assert.notDeepEqual(grouped.items, exposed.items);
    assert.match(exposed.reasons, /Teamfight.*(Camille|Nocturne)/);
    assert.deepEqual(grouped.runes.tactics.map(t => t.phase), ["Lane", "Teamfight"]);
    assert.ok(grouped.runes.tactics.some(t => t.chosen));
  });
}
test("bot-lane partners influence the page separately from the other team slots", () => {
  const foes = ["Jinx", "Lux"];
  const poke = runePlan(d, "MissFortune", [], foes, "Jinx", "ADC", [], ["Leona"], { ally: "Leona", enemy: "Lux" })!;
  const trade = runePlan(d, "MissFortune", [], ["Jinx", "Braum"], "Jinx", "ADC", [], ["Leona"], { ally: "Leona", enemy: "Braum" })!;
  assert.equal(poke.first[0].key, "ArcaneComet");
  assert.ok(poke.second.some(r => r.key === "SecondWind"));
  assert.match(poke.secondaryWhy, /Lux/);
  assert.equal(trade.first[0].key, "PressTheAttack");
  assert.match(trade.tactics.find(t => t.phase === "Lane")!.why, /Leona/);
  assert.equal(runePlan(d, "MissFortune", [], [], null, "ADC")!.tactics.length, 0);
});
test("Sett compares both purchases in the suggested slot as either side changes", () => {
  const friends = ["LeeSin", "Locke", "Zeri", "Soraka"];
  const foes = ["Mordekaiser", "Hecarim", "Leblanc", "Xayah", "Rakan"];
  const compare = (allies: string[], enemies: string[], data = d) =>
    build(data, "Sett", [], enemies, enemies[0] ?? null, allies, "Top")!.settComparison;
  const supported = compare(friends, foes)!;
  assert.equal(supported.choice.id, "2501");
  assert.equal(supported.other.id, "3742");
  assert.equal(supported.priorHP, 1250);
  assert.equal(supported.fullHealthAD, 85);
  assert.match(supported.why, /Soraka/);
  assert.match(supported.why, /Hecarim/);
  assert.match(supported.switchWhen, /Dead Man's Plate/);
  const physical = compare(friends, ["Darius", "Hecarim", "Zed", "Xayah", "Rakan"])!;
  assert.equal(physical.choice.id, "3742");
  assert.equal(physical.other.id, "2501");
  assert.match(physical.switchWhen, /Overlord's Bloodmail/);
  assert.notEqual(physical.slot, supported.slot);
  assert.equal(compare(["Graves", "Locke", "Jhin", "Brand"], foes)!.choice.id, "3742");
  assert.equal(compare([], [])!.choice.id, "2501");
  const items = { ...d.items };
  delete items["2501"];
  assert.equal(compare(friends, foes, { ...d, items }), null);
});
test("Bloodmail scales with bonus HP, separates maximum Retribution, and affects Sett W", () => {
  const setup = { ...defaults, hp: 1250 };
  const calc = (id: string, maxRetribution = false) =>
    calculate(d.version, d.champions.Sett, d.items[id], { ...setup, maxRetribution })!;
  const full = calc("2501"), low = calc("2501", true), plate = calc("3742");
  near(full["Total AD"] - plate["Total AD"], 85);
  near(low["Total AD"], full["Total AD"] * 1.1);
  near(full["Maximum HP"] - plate["Maximum HP"], 200);
  near(plate.Armor - full.Armor, 55);
  assert.ok(low["W · tengah, true damage"] > full["W · tengah, true damage"]);
  assert.ok(full["W · tengah, true damage"] > plate["W · tengah, true damage"]);
  near(calc("3742", true)["Total AD"], plate["Total AD"]);
});
test("effective HP, maximum, missing and current target HP damage", () => {
  near(effectiveHP(2000, 100), 4000);
  near(effectiveHP(2000, 50), 3000);
  near(afterResist(hpPortion(4500, 2000, 0.05, "max"), 100), 112.5);
  near(hpPortion(4500, 2000, 0.1, "missing"), 250);
  near(hpPortion(4500, 2000, 0.1, "current"), 200);
});
test("movement speed breakpoints and cooldown with existing haste", () => {
  near(softCap(600), 530);
  near(softCap(490), 475);
  near(softCap(415), 415);
  near(softCap(180), 200);
  near(cooldown(6, 25), 4.8);
  near(cooldown(6, 50), 4);
  near(growth(18), 17);
});
test("crit expectation and gold value of a component", () => {
  near(expectedCrit(100, 0.25, 2), 125);
  near(componentValue(d.items["1028"], d.items), 400);
});
const calc = (id: string, item?: string, a = {}, proc = false) =>
  calculate(
    d.version,
    d.champions[id],
    item ? d.items[item] : undefined,
    { ...defaults, ...a },
    proc,
  )!;
test("maximum HP and percentage improvement use same baseline", () => {
  const a = calc("Sett"),
    b = calc("Sett", "1028");
  near(b["Maximum HP"] - a["Maximum HP"], 150);
  near(gain(2000, 2350)!, 17.5);
  near(b["Had Grit"] - a["Had Grit"], 75);
});
test("Sett Grit must be charged for additional HP to increase current W shield", () => {
  near(calc("Sett", "1028", { grit: 0 })["W · shield awal"], 0);
  near(
    calc("Sett", "1028")["W · tengah, true damage"] -
      calc("Sett")["W · tengah, true damage"],
    18.75,
  );
});
test("TF AP ratios and gold-card cooldown use patch values", () => {
  const a = calc("TwistedFate"),
    b = calc("TwistedFate", "4629");
  near(b["Q · satu kad · raw"] - a["Q · satu kad · raw"], 59.5);
  near(b["W · Gold Card · raw"] - a["W · Gold Card · raw"], 35);
  near(b["Pick a Card · cooldown (s)"], 4.8);
});
test("Lich Bane and Energized proc toggles", () => {
  const q = "Spellblade · satu proc · raw";
  near(calc("TwistedFate", "3100", { level: 1 }, false)[q], 0);
  near(calc("TwistedFate", "3100", { level: 1 }, true)[q], 84);
  near(
    calc("Jhin", "3094", { energized: true })[
      "Energized · bonus satu hit · raw"
    ],
    40,
  );
  near(
    calc("Jhin", "3094", { energized: false })[
      "Energized · bonus satu hit · raw"
    ],
    0,
  );
});
test("Viktor evolved E is conditional", () => {
  assert.ok(!("E · letupan kedua kena · raw" in calc("Viktor")));
  near(
    calc("Viktor", undefined, { evolved: true, ap: 100 })[
      "E · letupan kedua kena · raw"
    ],
    160,
  );
});
test("Jhin item AS adds AD but leaves attack rate fixed", () => {
  const a = calc("Jhin"),
    b = calc("Jhin", "1042");
  assert.ok(b["Total AD"] > a["Total AD"]);
  near(b["Attack Speed · asas + stat"], a["Attack Speed · asas + stat"]);
  near(
    b["Crit · bonus MS sementara (%)"] - a["Crit · bonus MS sementara (%)"],
    4.4,
  );
});
test("MF single wave and full-channel conditional crit", () => {
  const a = calc("MissFortune", undefined, { level: 1, ultRank: 1, crit: 50 });
  near(a["R · satu wave biasa · raw"], 53);
  near(a["R · semua wave, purata crit · raw"], 53 * 1.225 * 14);
});
test("Xayah three feathers with damage falloff and crit scaling", () => {
  const a = calc("Xayah", undefined, { rank: 1, crit: 50, feathers: 3 });
  near(a["E · feather pertama · raw"], 62.5);
  near(a["E · 3 feather kena · raw"], 62.5 * 2.85);
});
test("unsupported formulas and patch mismatches are withheld", () => {
  assert.equal(
    calculate(d.version, d.champions.Ashe, undefined, defaults),
    null,
  );
  assert.equal(
    calculate("17.1.1", d.champions.Sett, undefined, defaults),
    null,
  );
  assert.equal(
    build({ ...d, version: "17.1.1" }, "Sett", [], [], null, [], "Top"),
    null,
  );
});
for (const id of Object.keys(deep))
  test(
    id + " generates legal items, distinct rune rows and classic spells",
    () => {
      const r: Role =
        id === "Sett"
          ? "Top"
          : ["Viktor", "TwistedFate"].includes(id)
            ? "Mid"
            : "ADC";
      for (const enemies of [
        [],
        ["Zed", "Nocturne"],
        ["Soraka", "Ornn", "Malphite"],
        ["Xerath", "Lux", "Brand"],
      ]) {
        const b = build(d, id, [], enemies, enemies[0] ?? null, [], r)!;
        const selected: string[] = [];
        for (const s of b.slots) {
          assert.ok(available(d.items[s.choice.id], id));
          assert.ok(compatible(selected, s.choice.id));
          selected.push(s.choice.id);
        }
        const runes = runePlan(
          d,
          id,
          [],
          enemies,
          enemies[0] ?? null,
          r,
          selected,
        )!;
        assert.notEqual(runes.primary.id, runes.secondary.id);
        runes.first.forEach((n, i) =>
          assert.ok(runes.primary.slots[i].runes.includes(n)),
        );
        assert.equal(runes.second.length, 2);
        assert.equal(
          new Set(
            runes.second.map((n) =>
              runes.secondary.slots.findIndex((s) => s.runes.includes(n)),
            ),
          ).size,
          2,
        );
        assert.equal(runes.shards.length, 3);
        assert.equal(runes.spells.length, 2);
      }
    },
  );
test("removed, exclusive, off-map or restricted item cannot be recommended", () => {
  const i = d.items["3100"];
  for (const change of [
    { maps: { 11: false } },
    { requiredChampion: "Ornn" },
    { inStore: false },
    { gold: { purchasable: false, total: 0 } },
  ])
    assert.equal(available({ ...i, ...change }, "Viktor"), false);
  assert.equal(available(undefined, "Sett"), false);
  assert.equal(compatible(["3033"], "3036"), false);
  const items = { ...d.items };
  delete items["3100"];
  assert.ok(
    build({ ...d, items }, "Viktor", [], [], null, [], "Mid")!.slots.every(
      (s) => s.choice.id !== "3100",
    ),
  );
});
test("no impossible rune page when data is missing", () =>
  assert.equal(
    runePlan({ ...d, runes: [] }, "Jhin", [], [], null, "ADC"),
    null,
  ));
test("validity checks incomplete game data", () => {
  for (const changes of [
    { champions: {} },
    { runes: [] },
    { items: {} },
    { summoners: {} },
    { champions: { Bad: { id: "Bad" } } },
  ])
    assert.equal(valid({ ...d, ...changes }), false);
});
test("latest Data Dragon matches bundled release", async () => {
  const res = await refresh(d, async () => [d.version]);
  assert.equal(res.data, d);
  assert.equal(res.warning, "");
});
test("failed version request keeps last successful release", async () => {
  const res = await refresh(d, async () => {
    throw Error("network");
  });
  assert.equal(res.data, d);
  assert.match(res.warning, /salinan lokal/);
});
const mockRelease = (url: string) => {
  const version = "17.1.1",
    data = url.endsWith("/champion.json")
      ? { Sett: d.champions.Sett }
      : url.endsWith("/item.json")
        ? d.items
        : url.endsWith("/summoner.json")
          ? d.summoners
          : url.endsWith("/Sett.json")
            ? { Sett: d.champions.Sett }
            : null;
  return url.endsWith("versions.json")
    ? [version]
    : url.endsWith("runesReforged.json")
      ? d.runes
      : { data, version };
};
test("complete new version commits atomically", async () => {
  let saved;
  const res = await refresh(
    d,
    async (u) => mockRelease(u),
    async (x) => {
      saved = x;
      return undefined;
    },
  );
  assert.equal(res.data.version, "17.1.1");
  assert.equal(saved, res.data);
  assert.equal(res.warning, "");
});
test("mismatched response and partial update leave cache untouched", async () => {
  for (const corrupt of [
    { version: "16.1.1", data: d.items },
    { version: "17.1.1", data: {} },
  ]) {
    let wrote = false;
    const r = await refresh(
      d,
      async (u) => (u.endsWith("item.json") ? corrupt : mockRelease(u)),
      async () => {
        wrote = true;
        return undefined;
      },
    );
    assert.equal(r.data, d);
    assert.equal(r.latest, "17.1.1");
    assert.equal(wrote, false);
  }
});
test("cache quota error retains valid new data in memory", async () => {
  const r = await refresh(
    d,
    async (u) => mockRelease(u),
    async () => {
      throw Error("quota");
    },
  );
  assert.equal(r.data.version, "17.1.1");
  assert.match(r.warning, /cache/);
});
test("autofill offers available roster picks for all five roles even without a pool", () => {
  const p = fresh();
  p.pool = [];
  p.priorities = {};
  for (const role of ["Top", "Jungle", "Mid", "ADC", "Support"] as const) {
    p.role = role;
    const first = advise(p, d.champions, "autofill")[0];
    p.bans = [first.id];
    p.picks[6] = "Vi";
    const choices = advise(p, d.champions, "autofill");
    assert.ok(choices.length >= 4);
    assert.ok(choices.every(x => lanes[role].has(x.id) && x.id !== first.id && x.id !== "Vi"));
    assert.deepEqual(advise(p, d.champions), []);
    p.bans = [];
    p.picks[6] = null;
  }
});

test("autofill changes support priorities with enemy dive, ally setup and bot lane poke", () => {
  const p = fresh();
  p.role = "Support";
  const candidate = (id: string) => advise(p, d.champions, "autofill").find(x => x.id === id)!;
  const baseline = candidate("Braum").score;
  p.picks[6] = "Vi";
  p.picks[3] = "Jinx";
  assert.ok(candidate("Braum").score > baseline);
  assert.match(candidate("Braum").notes.join(" "), /peel Jinx bila Vi/);
  assert.ok(candidate("Braum").score > candidate("Brand").score);
  p.picks = empty();
  p.picks[1] = "Amumu";
  assert.ok(candidate("Brand").score > candidate("Braum").score);
  assert.match(candidate("Brand").notes.join(" "), /Amumu/);
  const preLane = candidate("Karma").score;
  p.picks[8] = "Caitlyn";
  assert.ok(candidate("Karma").score > preLane);
  assert.match(candidate("Karma").notes.join(" "), /Caitlyn.*di lane/);
});

test("autofill credits cross-role experience, ignores the replaced pick and preserves the pool", () => {
  const p = fresh();
  p.role = "Support";
  const sett = () => advise(p, d.champions, "autofill").find(x => x.id === "Sett")!;
  const crossRole = sett().score;
  assert.match(sett().mastery, /Top/);
  p.picks[4] = "Malphite";
  assert.equal(sett().score, crossRole);
  assert.ok(!advise(p, d.champions, "autofill").some(x => x.id === "Malphite"));
  assert.equal(p.pool.filter(x => x.role === "Support").length, 0);
  p.pool.push({ id: "Sett", role: "Support", mastery: "Main Champion" });
  assert.ok(sett().score > crossRole);
  p.pool = [];
  assert.ok(sett().score < crossRole);
});

test("Sett weighs sole frontline duty against a health-stacking enemy jungler", () => {
  const foes = ["Gnar", "Zac", "Lux", "Caitlyn", "Blitzcrank"];
  const draft = (friends: string[]) => build(d, "Sett", [], foes, "Gnar", friends, "Top")!.slots;
  const slots = draft(["Belveth", "Karma", "Ziggs", "Soraka"]);
  assert.equal(slots[0].choice.id, "6631");
  assert.match(slots[0].reasons.join(" "), /satu-satunya frontline.*Zac/);
  assert.ok(slots[0].alternatives.some(item => item.id === "3153"));
  const visage = slots.find(slot => slot.choice.id === "3065");
  assert.match(visage!.reasons.join(" "), /Karma dan Soraka/);
  assert.equal(draft(["DrMundo", "Karma", "Ziggs", "Soraka"])[0].choice.id, "3153");
  assert.equal(draft(["Belveth", "Karma", "Soraka"])[0].choice.id, "3153");
});

test("empty boards offer safe picks across roles, adapt to bans and retire blind rankings on the first pick", () => {
  const p = fresh();
  const first = { Top: "Gragas", Jungle: "JarvanIV", Mid: "Ahri", ADC: "Ezreal", Support: "Karma" };
  for (const role of Object.keys(first) as Role[]) {
    p.role = role;
    p.picks = empty();
    p.bans = [];
    const list = () => advise(p, d.champions, "autofill");
    const picks = list();
    assert.equal(picks[0].id, first[role]);
    assert.equal(picks[0].mastery, "Luar pool kau");
    assert.ok(picks.slice(0, 3).every(x => x.tier === "Sangat sesuai" && x.notes.length >= 2));
    p.bans = [picks[0].id];
    assert.equal(list()[0].id, picks[1].id);
    p.bans = picks.slice(0, 5).map(x => x.id);
    assert.ok(list().every(x => !p.bans.includes(x.id)));
    assert.equal(list()[0].tier, "Sangat sesuai");
    p.bans = [];
    p.picks[5] = "Garen";
    assert.ok(!list().find(x => x.id === first[role])!.notes.includes(picks[0].notes[0]));
    p.picks = empty();
    assert.equal(list()[0].id, first[role]);
  }
});

test("draft fit ranks an out-of-pool ADC over a main and orders the three tiers", () => {
  const p = fresh();
  p.role = "ADC";
  p.pool = [{ id: "Jhin", role: "ADC", mastery: "Main Champion" }];
  p.picks[5] = "Ornn";
  p.picks[6] = "Zac";
  const picks = advise(p, d.champions, "autofill");
  assert.equal(picks[0].mastery, "Luar pool kau");
  assert.equal(picks[0].tier, "Sangat sesuai");
  assert.deepEqual([...new Set(picks.map(x => x.tier))], ["Sangat sesuai", "Sesuai", "Kurang sesuai"]);
  assert.equal(picks.find(x => x.id === "Jhin")?.tier, "Kurang sesuai");
  assert.equal(advise(p, d.champions, "pool")[0].tier, "Kurang sesuai");
  assert.ok(picks.every((pick, i) => !i || picks[i - 1].draftFit >= pick.draftFit));
  p.bans.push(picks[0].id);
  assert.ok(!advise(p, d.champions, "autofill").some(x => x.id === p.bans[0]));
  p.picks = empty();
  const opening = advise(p, d.champions, "autofill");
  assert.equal(opening[0].tier, "Sangat sesuai");
  assert.equal(opening[0].mastery, "Luar pool kau");
  assert.equal(opening.find(x => x.id === "Jhin")!.tier, "Sesuai");
});

test("slot four keeps the first three purchases on both sides and accounts for Visage shield exactly once", () => {
  const c = d.champions.Sett;
  const owned = ["6631", "3111", "3071"].map(id => d.items[id]);
  const calc = (key?: string, prefix = owned, setup = defaults) =>
    calculate(d.version, c, key ? d.items[key] : undefined, setup, false, { owned: prefix })!;
  const baseline = calc();
  near(baseline["Maximum HP"] - calc(undefined, [])["Maximum HP"], 450 + Number(d.items["3071"].stats.FlatHPPoolMod));
  const equivalentHP = { ...defaults, hp: d.items["3065"].stats.FlatHPPoolMod };
  const shieldSetup = { ...defaults, grit: 80000 / calc("3065")["Maximum HP"] };
  const visage = calc("3065", owned, shieldSetup);
  const equal = calc(undefined, owned, { ...equivalentHP, grit: shieldSetup.grit });
  near(equal["W · shield awal"], 400);
  near(visage["W · shield awal"], 500);
  near(visage["W · tengah, true damage"], equal["W · tengah, true damage"]);
  const later = calc("3053", [...owned, d.items["3065"]]);
  near(later["W · shield awal"], later["Had Grit"] * 1.25);
  near(calc("3065", owned, { ...defaults, grit: 0 })["W · shield awal"], 0);
  near(calc("3742").Armor - baseline.Armor, 55);
});

test("previous Deathcap and Lich Bane apply to a new purchase and its proc", () => {
  const c = d.champions.Viktor, owned = [d.items["3089"], d.items["3100"]];
  const calc = (key?: string) => calculate(d.version, c, key ? d.items[key] : undefined,
    defaults, true, { owned })!;
  near(calc("3135").AP - calc().AP, d.items["3135"].stats.FlatMagicDamageMod * 1.3);
  near(calc("3135")["Spellblade · satu proc · raw"] - calc()["Spellblade · satu proc · raw"],
    0.45 * (calc("3135").AP - calc().AP));
  assert.ok(calc("3135")["Spellblade · satu proc · lepas MR"] > calc()["Spellblade · satu proc · lepas MR"]);
  assert.equal(calculate("16.24.1", c, undefined, defaults, false, { owned }), null);
});

test("both legal rune pages share the inventory and conditional buffs require an explicit proc", () => {
  const friends = ["Belveth", "Karma", "Ziggs", "Soraka"], foes = ["Gnar", "Zac", "Lux", "Caitlyn", "Blitzcrank"];
  const plan = (alternative: boolean) => runePlan(d, "Sett", [], foes, "Gnar", "Top", ["6631"], friends, undefined, alternative)!;
  const page = plan(false), other = plan(true);
  assert.equal(page.first[0].key, "Conqueror");
  assert.equal(other.first[0].key, page.alt!.key);
  assert.equal(other.first.length, 4);
  assert.equal(other.second.length, 2);
  assert.ok(other.primary.key !== other.secondary.key);
  const owned = [d.items["6631"], d.items["3111"], d.items["3071"]];
  const run = (r: typeof page, active: boolean) => calculate(d.version, d.champions.Sett,
    d.items["3065"], { ...defaults, level: 18 }, false, { owned, page: r, keystoneActive: active })!;
  const idle = run(page, false), stacked = run(page, true), burst = run(other, true);
  near(idle["W · shield awal"], idle["Had Grit"] * 1.25 * 1.05);
  near(stacked["Total AD"] - idle["Total AD"], 12 * 4 * 0.6);
  near(stacked["Maximum HP"], burst["Maximum HP"]);
  near(burst["Rune · proc · raw"], 160);
  near(burst["W · tepi · raw"], run(other, false)["W · tepi · raw"] * 1.08);
  near(burst["W · tengah, true damage"], run(other, false)["W · tengah, true damage"]);
  assert.equal(run(other, false)["Rune · proc · raw"], undefined);
  assert.ok(stacked["W · tengah, true damage"] > burst["W · tengah, true damage"]);
});

test("changing a purchase updates later inventory, ignores illegal choices and survives restore", () => {
  const friends = ["Belveth", "Karma", "Ziggs", "Soraka"], foes = ["Gnar", "Zac", "Lux", "Caitlyn", "Blitzcrank"];
  const p = fresh();
  p.purchases = { draft: "test", slots: { 0: "3153", 1: "bad" } };
  const saved = restore(JSON.stringify(p), ids);
  assert.deepEqual(saved.purchases?.slots, { 0: "3153" });
  const slots = build(d, "Sett", [], foes, foes[0], friends, "Top", undefined, p.purchases.slots)!.slots;
  assert.equal(slots[0].choice.id, "3153");
  assert.ok(slots[1].choice.id !== "bad");
  assert.equal(new Set(slots.map(s => s.choice.id)).size, slots.length);
  const top = slots.slice(0, 3).map(s => d.items[s.choice.id]);
  const stats = calculate(d.version, d.champions.Sett, undefined, defaults, false, { owned: top })!;
  assert.ok(stats["On-hit · HP semasa target · raw"] > 0);
});

test("time, level and stacks modify both purchases under the same rune assumptions", () => {
  const page = runePlan(d, "Viktor", [], [], null, "Mid")!;
  assert.equal(page.first[0].key, "ArcaneComet");
  const owned = [d.items["6655"]];
  const calc = (level: number, minutes: number, key?: string) => calculate(d.version,
    d.champions.Viktor, key ? d.items[key] : undefined, { ...defaults, level }, false,
    { owned, page, minutes, keystoneActive: true })!;
  near(calc(11, 20).AP - calc(11, 0).AP, 24);
  near(calc(11, 20, "3089").AP, (calc(11, 20).AP + 130) * 1.3);
  near(calc(11, 20)["Ability Haste"] - calc(4, 20)["Ability Haste"], 10);
  near(calc(1, 0)["Rune · proc · raw"], 15 + 0.05 * calc(1, 0).AP);
  const attack = runePlan(d, "Xayah", [], [], null, "ADC")!;
  const run = (legendStacks: number) => calculate(d.version, d.champions.Xayah, undefined,
    defaults, false, { page: attack, legendStacks })!;
  near(run(10)["Attack Speed · asas + stat"] - run(0)["Attack Speed · asas + stat"], 0.15 * 0.658);
});

test("Sett's recommended keystone can change with a second frontline and a duelling build", () => {
  const enemies = ["DrMundo", "Graves", "Ahri", "Jhin", "Lux"];
  const plan = (allies: string[]) => runePlan(d, "Sett", [], enemies, "DrMundo", "Top", ["3153"], allies)!;
  assert.equal(plan(["Sejuani", "Karma", "Ziggs", "Soraka"]).first[0].key, "PressTheAttack");
  assert.equal(plan(["Belveth", "Karma", "Ziggs", "Soraka"]).first[0].key, "Conqueror");
});

test("Overgrowth counts the shared inventory at 120 units and low HP affects only the Revitalize shield modifier", () => {
  const page = runePlan(d, "Sett", ["Health"], ["Zac"], "Zac", "Top")!;
  assert.ok(page.second.some(r => r.key === "Overgrowth"));
  const calc = (units: number) => calculate(d.version, d.champions.Sett, d.items["3065"], defaults, false,
    { owned: [d.items["6631"]], page, overgrowthUnits: units })!;
  near(calc(119)["Maximum HP"], calc(0)["Maximum HP"] + 42);
  near(calc(120)["Maximum HP"], (calc(0)["Maximum HP"] + 45) * 1.035);
  const rev = runePlan(d, "Sett", ["Health"], ["Zac"], "Zac", "Top", [], ["Karma"])!;
  const shield = (healthPercent: number) => calculate(d.version, d.champions.Sett, d.items["3065"],
    defaults, false, { page: rev, healthPercent })!;
  near(shield(39)["W · shield awal"], shield(40)["W · shield awal"] * 1.1);
  near(shield(39)["W · tengah, true damage"], shield(40)["W · tengah, true damage"]);
});

test("Jak'Sho separates ongoing combat from base resistances and includes prior items once", () => {
  const owned = [d.items["3047"], d.items["3065"]];
  const before = calculate(d.version, d.champions.Sett, undefined, defaults, false, { owned })!;
  const after = calculate(d.version, d.champions.Sett, d.items["6665"], defaults, false, { owned })!;
  near(after.Armor - before.Armor, 45);
  near(after["Magic Resistance"] - before["Magic Resistance"], 45);
  near(after["Jak'Sho · armor selepas 5s"] - after.Armor, (25 + 45) * 0.3);
  near(after["Jak'Sho · MR selepas 5s"] - after["Magic Resistance"], (50 + 45) * 0.3);
  near(after["Jak'Sho · Effective HP magic selepas 5s"], effectiveHP(after["Maximum HP"], after["Jak'Sho · MR selepas 5s"]));
  assert.equal(before["Jak'Sho · armor selepas 5s"], undefined);
});
