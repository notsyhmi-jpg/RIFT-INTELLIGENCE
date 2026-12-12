import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { roles, type Dataset } from "../src/data/types.ts";
import { championJobs } from "../src/data/championJobs.ts";
import { build, available, compatible } from "../src/core/build.ts";
import { starterBuild } from "../src/core/starterBuild.ts";

for (const file of ["16.23.1/snapshot.json", "snapshot.json"]) {
  const d: Dataset = JSON.parse(readFileSync(new URL("../public/riot/" + file, import.meta.url), "utf8"));
  test(d.version + " has a complete legal shopping list for every selectable champion and role", () => {
    assert.deepEqual(Object.keys(championJobs).sort(), Object.keys(d.champions).sort());
    for (const id of Object.keys(d.champions)) for (const role of roles) {
      for (const enemies of [[], ["Khazix", "Leona"], ["Lux", "Syndra", "Ornn"], ["Zac", "Ornn"], ["Jinx", "Draven", "Jayce"]]) {
        const p = starterBuild(d, id, role, [], enemies.filter(x => x !== id), enemies[0] ?? null);
        assert.ok(p, id + " " + role);
        assert.ok(p.job.action && p.job.duty && p.job.pivot && p.job.lanePlan);
        assert.ok(p.items.includes(p.fight.ids[0]));
        assert.ok(p.slots.every(s => s.choice.why && !s.choice.why.includes("undefined")));
        for (const slot of p.slots) {
          assert.ok(slot.alternatives.length, id + " slot " + slot.group);
          for (const alt of slot.alternatives) {
            assert.ok(alt.why && !alt.why.includes("undefined"));
            assert.ok(available(d.items[alt.id], id) && compatible(p.items.slice(0, slot.group), alt.id));
          }
        }
        assert.equal(p.items.length, role === "Support" ? 5 : 6);
        assert.ok(available(d.items[p.start], id));
        if (role === "Support") assert.equal(p.start, "3865");
        if (role === "Jungle") assert.equal(p.start, "1103");
        for (const [i, key] of p.items.entries()) {
          assert.ok(available(d.items[key], id));
          assert.ok(compatible(p.items.slice(0, i), key));
        }
      }
    }
  });
  test(d.version + " Ezreal keeps Tear and core purchases when buying protection earlier", () => {
    const plan = (friends: string[], foes: string[]) => starterBuild(d, "Ezreal", "ADC", friends, foes, null)!;
    const base = plan([], []);
    assert.deepEqual(base.items, ["3078","3158","3004","3161","6694","3026"]);
    assert.match(base.notes.join(" "), /Tear/);
    const dive = plan([], ["Khazix"]);
    assert.deepEqual(dive.items.slice(0, 3), base.items.slice(0, 3));
    assert.equal(dive.items[3], "3026");
    assert.match(dive.notes.join(" "), /Kha'Zix/);
    assert.deepEqual(plan(["Braum"], ["Khazix"]).items, base.items);
    assert.equal(plan([], ["Ornn", "Zac"]).items[3], "6694");
    assert.equal(starterBuild({ ...d, version: "99.1.1" }, "Ezreal", "ADC", [], [], null), null);
    assert.equal(starterBuild(d, "Unknown", "ADC", [], [], null), null);
  });
  test(d.version + " prioritises a carry, an area shield or an ally buff according to the visible draft", () => {
    const support = (id: string, ally: string, foes: string[]) =>
      build(d, id, [], foes, null, [ally], "Support", { ally, enemy: foes[0] })!;
    const guard = support("Leona", "Jinx", ["Khazix"]);
    assert.equal(guard.slots[0].choice.id, "3109");
    assert.match(guard.job.why, /Jinx/);
    assert.match(guard.job.lanePlan, /Kha'Zix/);
    assert.equal(support("Leona", "Jinx", ["Amumu", "Kennen"]).slots[0].choice.id, "3190");
    assert.equal(support("Karma", "Jinx", []).slots[2].choice.id, "3504");
    assert.equal(support("Karma", "Lux", []).slots[2].choice.id, "6616");
  });
  test(d.version + " opening, boots and frontline responsibility respond to both teams", () => {
    const magic = ["Lux", "Morgana", "Syndra", "Brand", "Karthus"];
    const physical = ["Caitlyn", "Zed", "Graves", "Jinx", "Draven"];
    const top = (foes: string[], friends: string[]) => build(d, "Ornn", [], foes, foes[0], friends, "Top")!;
    const tank = top(physical, ["Ashe", "Karma", "Ahri", "Kindred"]);
    assert.equal(tank.job.solo, true);
    assert.equal(top(physical, ["Ashe", "Karma", "Ahri"]).job.solo, false);
    assert.equal(top(physical, ["Ashe", "Karma", "Ahri", "Zac"]).job.solo, false);
    assert.deepEqual(tank.slots.slice(0, 2).map(s => s.choice.id), ["3068", "3047"]);
    assert.deepEqual(top(magic, []).slots.slice(0, 2).map(s => s.choice.id), ["6664", "3111"]);
    const bruiser = build(d, "Aatrox", [], ["Gnar", "Lux", "Zac"], "Gnar",
      ["Karma", "Kindred", "Jinx", "Soraka"], "Top")!;
    assert.match(bruiser.slots.find(s => s.choice.id === "3065")!.reasons.join(" "), /Karma dan Soraka/);
  });
  test(d.version + " Visage requires magic pressure and dependable sustain, with a manual override", () => {
    const mixed = ["Mordekaiser", "Hecarim", "Leblanc", "Xayah", "Rakan"];
    const plan = (ally: string, foes = mixed, id = "Sett", purchases = {}) =>
      build(d, id, [], foes, foes[0], ["LeeSin", "Locke", "Zeri", ally], "Top", undefined, purchases)!.slots;
    for (const ally of ["Lux", "Janna", "Yuumi", "Lulu", "Seraphine"]) {
      const slots = plan(ally);
      assert.ok(!slots.some(s => s.choice.id === "3065"), ally);
      const slot = slots.find(s => s.alternatives.some(a => a.id === "3065"))!;
      assert.match(slot.alternatives.find(a => a.id === "3065")!.why, /alternatif/);
      assert.ok(plan(ally, mixed, "Sett", { [slot.group]: "3065" }).some(s => s.choice.id === "3065"));
    }
    assert.ok(!plan("Karma", ["Mordekaiser", "Vi", "Zed", "Jinx", "Leona"]).some(s => s.choice.id === "3065"));
    assert.ok(plan("Soraka").some(s => s.choice.id === "3065"));
    assert.ok(plan("Lux", mixed, "Aatrox").some(s => s.choice.id === "3065" && s.reasons.join(" ").includes("sustain sendiri")));
  });
  test(d.version + " earlier manual choices reflow the route and block conflicting passives", () => {
    const path = (purchases: Record<number, string>) =>
      build(d, "Ezreal", [], [], null, [], "ADC", undefined, purchases)!.slots;
    const swapped = path({ 0: "6662", 3: "3078", 4: "6694", 5: "3036" });
    assert.equal(swapped[0].choice.id, "6662");
    assert.equal(swapped[2].choice.id, "3004");
    assert.ok(!swapped.some(s => s.choice.id === "3078"));
    assert.equal(swapped.filter(s => ["6694", "3036"].includes(s.choice.id)).length, 1);
    assert.deepEqual(path({}).map(s => s.choice.id), ["3078", "3158", "3004", "3161", "6694", "3026"]);
  });
  test(d.version + " fighters adapt to frontline cover, sustained mixed damage and specialist threats", () => {
    const friends = ["Belveth", "Karma", "Ziggs", "Soraka"];
    const mixed = ["Gnar", "Zac", "Lux", "Caitlyn", "Blitzcrank"];
    const plan = (id: string, allies = friends, enemies = mixed, purchases = {}) =>
      build(d, id, [], enemies, enemies[0], allies, "Top", undefined, purchases)!;
    for (const id of ["Sett", "Darius", "Aatrox", "Mordekaiser"]) {
      const solo = plan(id);
      const index = solo.slots.findIndex(s => s.choice.id === "6665");
      assert.ok(index >= 3, id);
      assert.match(solo.slots[index].reasons.join(" "), /frontline.*5 saat/);
      assert.ok(solo.fight?.ids.includes("6665"));
      const covered = plan(id, ["Ornn", ...friends.slice(1)]);
      assert.ok(!covered.slots.some(s => s.choice.id === "6665"));
      const option = covered.slots.find(s => s.alternatives.some(x => x.id === "6665"))!;
      assert.ok(option);
      const changed = plan(id, ["Ornn", ...friends.slice(1)], mixed, { [option.group]: "6665" });
      assert.equal(changed.slots.filter(s => s.choice.id === "6665").length, 1);
      assert.equal(plan(id, friends.slice(0, 3)).job.solo, false);
    }
    const physical = plan("Sett", friends, ["Darius", "Graves", "Zed", "Caitlyn", "Jinx"]);
    assert.ok(physical.slots.some(s => s.choice.id === "3143"));
    const magic = plan("Sett", friends, ["Mordekaiser", "Lillia", "Syndra", "Ahri", "Brand"]);
    assert.ok(magic.slots.some(s => ["4401", "2504"].includes(s.choice.id)));
    const burst = plan("Sett", friends, ["Zed", "Khazix", "Leblanc", "Ezreal", "Janna"]);
    for (const matchup of [physical, magic, burst]) {
      assert.ok(matchup.slots.every(s => s.choice.id !== "6665"));
    }
  });
}
