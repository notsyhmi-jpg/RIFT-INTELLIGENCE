import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { suggestBan, previewRole } from "../src/core/bans.ts";
import { choose, fresh } from "../src/core/profile.ts";
import { lanes } from "../src/data/intelligence.ts";
import { laneBans, personalBans } from "../src/data/banMatchups.ts";
import { roles, type Dataset } from "../src/data/types.ts";

for (const file of ["16.23.1/snapshot.json", "snapshot.json"]) {
  const d: Dataset = JSON.parse(readFileSync(new URL("../public/riot/" + file, import.meta.url), "utf8"));
  test(d.version + " preview explains Sett's lane and skips unavailable champions without modifying the draft", () => {
    const p = fresh();
    assert.equal(previewRole("Sett", "Mid"), "Top");
    assert.equal(previewRole("Sett", "Support"), "Support");
    assert.equal(suggestBan(d, p, "Sett", "Support")?.target, "Janna");
    const first = suggestBan(d, p, "Sett", "Top")!;
    assert.equal(first.target, "Vayne");
    assert.match(first.why, /Condemn.*Tumble/);
    assert.equal(first.specific, true);
    assert.deepEqual(p, fresh());
    const after = choose(p, "ban", first.target);
    assert.equal(suggestBan(d, after, "Sett", "Top")?.target, "Quinn");
    const picked = choose(choose(after, 6, "Quinn"), 0, "Sett");
    assert.equal(suggestBan(d, picked, "Sett", "Top")?.target, "Jax");
    assert.equal(suggestBan(d, choose(p, 4, "Vayne"), "Sett", "Top")?.target, "Quinn");
    assert.equal(suggestBan(d, after, "Vayne", "Top"), null);
    assert.equal(suggestBan(d, { ...p, bans: Object.keys(d.champions).slice(0, 10) }, "Sett", "Top"), null);
    assert.equal(suggestBan({ ...d, version: "99" }, p, "Sett", "Top"), null);
  });
  test(d.version + " role suggestions cover the roster and use available lane opponents only", () => {
    const p = fresh();
    for (const role of roles) {
      for (const id of Object.keys(personalBans[role] ?? {})) assert.ok(d.champions[id], id);
      for (const [id, why] of Object.values({ ...personalBans[role], ...laneBans[role] }).flat()) {
        assert.ok(d.champions[id] && lanes[role].has(id) && why, role + " " + id);
      }
      for (const id of Object.keys(d.champions)) {
        const result = suggestBan(d, p, id, role)!;
        assert.ok(result && result.target !== id && result.why && lanes[role].has(result.target), role + " " + id);
      }
    }
    assert.equal(suggestBan(d, p, "Vi", "Jungle")?.target, "Poppy");
    assert.equal(suggestBan(d, p, "TwistedFate", "Mid")?.target, "Fizz");
    assert.equal(suggestBan(d, p, "Jhin", "ADC")?.target, "Draven");
    assert.equal(suggestBan(d, p, "Leona", "Support")?.target, "Morgana");
  });
}
