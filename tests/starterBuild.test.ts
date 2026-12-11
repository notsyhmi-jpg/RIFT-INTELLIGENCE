import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { roles, type Dataset } from "../src/data/types.ts";
import { available, compatible } from "../src/core/build.ts";
import { starterBuild } from "../src/core/starterBuild.ts";

for (const file of ["16.23.1/snapshot.json", "snapshot.json"]) {
  const d: Dataset = JSON.parse(readFileSync(new URL("../public/riot/" + file, import.meta.url), "utf8"));
  test(d.version + " has a complete legal shopping list for every selectable champion and role", () => {
    for (const id of Object.keys(d.champions)) for (const role of roles) {
      for (const enemies of [[], ["Khazix", "Leona"], ["Lux", "Syndra", "Ornn"], ["Zac", "Ornn"], ["Jinx", "Draven", "Jayce"]]) {
        const p = starterBuild(d, id, role, [], enemies.filter(x => x !== id), enemies[0] ?? null);
        assert.ok(p, id + " " + role);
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
}
