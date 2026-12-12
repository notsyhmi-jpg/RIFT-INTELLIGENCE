import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import type { Dataset } from "../src/data/types.ts";
import { lanes, damage } from "../src/data/intelligence.ts";
import { runeEffect } from "../src/core/runeEffects.ts";
import { runePlan } from "../src/core/runes.ts";
import { build } from "../src/core/build.ts";
import { basic, basicDuty } from "../src/core/basic.ts";
import { calculate } from "../src/core/scaling.ts";
import { defaults } from "../src/core/math.ts";
import { valid } from "../src/data/loader.ts";
test("current offline release is complete and cannot use another patch's formulas", () => {
  const bundled: Dataset = JSON.parse(
    readFileSync(
      new URL("../public/riot/snapshot.json", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(valid(bundled));
  assert.equal(
    bundled.version,
    JSON.parse(
      readFileSync(
        new URL("../public/riot/version.json", import.meta.url),
        "utf8",
      ),
    ),
  );
  if (bundled.version !== "16.23.1") {
    assert.equal(
      calculate(bundled.version, bundled.champions.Sett, undefined, defaults),
      null,
    );
    const shop = build(bundled, "TwistedFate", [], [], null, [], "Mid");
    assert.equal(shop?.slots.length, 6);
    assert.equal(shop?.settComparison, null);
    assert.equal(build({ ...bundled, version: "16.25.1" }, "TwistedFate", [], [], null, [], "Mid"), null);
    assert.equal(runePlan(bundled, "Viktor", [], [], null, "Mid"), null);
  }
  for (const c of Object.values(bundled.champions))
    assert.ok(
      existsSync(
        new URL(
          "../public/riot/" + bundled.version + "/" + c.image.sprite,
          import.meta.url,
        ),
      ),
    );
});
const d: Dataset = JSON.parse(
  readFileSync(
    new URL("../public/riot/16.23.1/snapshot.json", import.meta.url),
    "utf8",
  ),
);
test("all bundled portraits, item and summoner sprites and rune icons exist offline", () => {
  const files = new Set(
    [
      ...Object.values(d.champions),
      ...Object.values(d.items),
      ...Object.values(d.summoners),
    ].map((x) => x.image.sprite),
  );
  for (const t of d.runes)
    for (const r of [t, ...t.slots.flatMap((s) => s.runes)]) files.add(r.icon);
  for (const file of files)
    assert.ok(
      existsSync(
        new URL("../public/riot/" + d.version + "/" + file, import.meta.url),
      ),
      file,
    );
});
test("each current champion has a curated role and primary damage classification", () => {
  for (const id of Object.keys(d.champions)) {
    assert.notEqual(damage(id), "Belum pasti");
    assert.ok(
      Object.values(lanes).some((r) => r.has(id)),
      id,
    );
  }
});
test("basic shop advice respects role and verified coverage", () => {
  assert.ok(basic(d, "Lux", "Mid", []).item);
  assert.equal(basic(d, "Lux", "Jungle", []).item, null);
  assert.equal(basic(d, "Locke", "Mid", []).rune, null);
});
test("support quest space and jungle summoner", () => {
  const b = build(d, "Sett", [], [], null, [], "Support")!;
  assert.equal(b.start, "3865");
  assert.ok(b.slots.length <= 5);
  assert.equal(
    runePlan(d, "Sett", [], [], null, "Jungle")?.spells[1].id,
    "SummonerSmite",
  );
});
test("playstyle switches keystone, shard and summoner when appropriate", () => {
  const r = runePlan(d, "TwistedFate", ["Movement Speed"], [], null, "Mid")!;
  assert.equal(r.first[0].name, "Stormraider's Surge");
  assert.equal(r.spells[1].name, "Ghost");
  assert.ok(r.shards.includes("Move Speed +2.5%"));
  const balance = runePlan(d, "TwistedFate", [], [], null, "Mid")!;
  assert.equal(balance.first[0].name, "Electrocute");
  assert.equal(balance.spells[1].name, "Teleport");
});
test("ranged movement rune uses ranged modifier then movement soft cap", () => {
  assert.match(runeEffect("PhaseRush", true, 330), /442.04/);
  assert.match(runeEffect("Conqueror", false, 340), /40 HP/);
});
test("R and attack damage assumptions produce distinct raw and mitigated results", () => {
  const a = calculate(d.version, d.champions.Jhin, undefined, {
    ...defaults,
    level: 1,
    rank: 1,
    ultRank: 1,
    targetHP: 1000,
    currentHP: 1000,
    armor: 100,
  })!;
  const expected = 64 + 0.25 * 61 * 1.04;
  assert.ok(Math.abs(a["R · satu peluru biasa · raw"] - expected) < 1e-8);
  assert.equal(
    a["Peluru keempat · crit + missing HP · raw"],
    a["Total AD"] * 1.5,
  );
  assert.equal(a["R · peluru keempat · lepas armor"], expected);
});
test("single-target four-second auto window excludes right endpoint and movement", () => {
  const a = calculate(d.version, d.champions.MissFortune, undefined, {
    ...defaults,
    level: 1,
    crit: 0,
    armor: 0,
  })!;
  assert.equal(a["Auto kena dalam 4s"], 3);
  assert.equal(a["Auto sahaja · purata DPS 4s · raw"], (3 * 55) / 4);
});
test("support duty switches between shielding the group and protecting one carry", () => {
  const duty = (enemies: string[], version = d.version) =>
    basicDuty({ ...d, version }, "Leona", "Support", ["Jinx"], enemies);
  assert.equal(duty(["Malphite"]).item, "3190");
  assert.match(duty(["Malphite"]).why, /Malphite/);
  assert.equal(duty(["Vi"]).item, "3109");
  assert.match(duty(["Vi"]).why, /Jinx/);
  assert.equal(duty(["Vi"], "16.24.1").item, undefined);
  assert.equal(basicDuty(d, "Leona", "Top", ["Jinx"], ["Vi"]).item, undefined);
  assert.equal(basicDuty(d, "Leona", "Support", [], []).duty, "Tugas belum jelas");
});

test("the same Viktor lane changes purchase priority when his team needs sustained damage", () => {
  const enemies = ["DrMundo", "Nidalee", "Ahri", "Caitlyn", "Soraka"];
  const plan = (adc: string) => build(d, "Viktor", [], enemies, "Ahri", ["Garen", "Elise", adc, "Nami"], "Mid")!;
  const primary = plan("Jhin");
  const follow = plan("Jinx");
  assert.match(primary.fight!.why, /DPS berulang.*Dr\. Mundo/);
  assert.ok(primary.fight!.ids.includes(primary.slots[0].choice.id));
  assert.notEqual(primary.slots[0].choice.id, follow.slots[0].choice.id);
  assert.notEqual(primary.fight!.duty, follow.fight!.duty);
  assert.equal(build(d, "Viktor", [], [], null, [], "Mid")!.fight, undefined);
});
