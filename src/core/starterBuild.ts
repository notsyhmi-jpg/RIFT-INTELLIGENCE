import { kitRoute, type BuildFamily } from "../data/kitBuilds.ts";
import { championJobs } from "../data/championJobs.ts";
import { flexItems, itemAdvice } from "../data/itemDecisions.ts";
import { has, hpScalingFront } from "../data/intelligence.ts";
import type { Dataset, Priority, Role } from "../data/types.ts";
import { available, compatible, evaluate } from "./shop.ts";
import { planJob } from "./job.ts";
import { itemRules, pickNames, visagePlan } from "./composition.ts";
import type { DuoLane } from "./poolPlan.ts";
import { itemStats } from "./math.ts";
import { fighterDefense, tankOptions } from "./fighterDefense.ts";

// Opening alternatives must still let the champion farm or perform their role.
// Delay resistance/penetration pivots until the core is online.
function openers(id: string, family: BuildFamily, base: string, role: Role) {
  if (id === "Ezreal") return ["6662", "3004"];
  if (id === "Jayce") return ["3004", "3142"];
  if (id === "Pyke") return ["3142", "3179"];
  if (family === "tank") return role === "Support" || base === "3190"
    ? ["3109", "3050"] : ["6664", "3084", "3068"];
  if (family === "enchanter") return ["2065", "6617", "3107"];
  if (family === "assassin") return ["6692", "3142", "6698"];
  if (family === "marksman") return base === "3153" || base === "6672"
    ? ["6672", "3153", "3095"] : ["3095", "6676", "3032"];
  if (family === "fighter") return ["6610", "6631", "6692"];
  if (role === "Support") return ["3116", "6653", "3107"];
  if (["6655", "2503", "6657", "3003"].includes(base)) return ["6655", "2503", "6657"];
  return ["3152", "6653", "4633"];
}

export function starterBuild(d: Dataset, id: string, role: Role, friends: string[], foes: string[], lane: string | null,
  priorities: Priority[] = [], duo?: DuoLane, purchases: Record<number, string> = {}) {
  const route = kitRoute(id, role);
  if (!["16.23.1", "16.24.1"].includes(d.version) || !d.champions[id] || !route) return null;
  const kit = championJobs[id];
  const job = planJob(d, id, role, friends, foes, lane, duo);
  const { family, items: base } = route;
  const supportTank = role === "Support" && family === "tank";
  const fighter = family === "fighter" || (family === "mage" &&
    ["Diana", "Gragas", "Gwen", "Lillia", "Mordekaiser", "Rumble", "Singed", "Sylas"].includes(id));
  const front = family === "fighter" || family === "tank";
  const name = (ids: string[]) => pickNames(ids, d.champions);
  const visage = visagePlan(id, friends, foes, d.champions);
  const rules = itemRules(id, foes, lane, friends, d.champions, duo, undefined, visage);
  const favor = (ids: string[], weight: number, why: string) => rules.push({ ids, weight, why });
  const physical = foes.filter(x => has(x, "physical"));
  const autoLane = job.autos.filter(x => x === lane || x === duo?.enemy);
  const hpTargets = foes.filter(x => hpScalingFront.has(x));
  const alliedMages = friends.filter(x => has(x, "magic") && !has(x, "front"));
  const backline = friends.filter(x => has(x, "dps") || has(x, "poke"));
  const dive = job.threats.filter(x => has(x, "dive") && (!has(x, "front") || has(x, "burst")));
  const healing = foes.filter(x => has(x, "healing"));
  const first = openers(id, family, base[0], role);
  const signature = kit.item;
  if (job.kind === "guard" && job.threats.length && backline.length) {
    favor(["3190", "3116", "6631", "4629"], 7,
      `Bantu ${name(backline)} bertahan bila ${name(job.threats)} cuba masuk.`);
  }
  if (job.triggerWhy) favor([signature], 15, job.triggerWhy);
  if (duo?.ally && role === "ADC" && (has(duo.ally, "catch") || has(duo.ally, "engage")))
    favor(["6676", "3508", "3078", "6672"], 7,
      `Bila ${name([duo.ally])} kunci target, kau ada ruang untuk sambung hit sebelum dia sempat undur.`);
  if (duo?.ally && role === "Support" && family === "enchanter") {
    if (job.allyAutos.includes(duo.ally)) favor(["3504"], 6, `Buff auto pasangan lane kau, ${name([duo.ally])}.`);
    else if (alliedMages.includes(duo.ally)) favor(["6616"], 6, `Beri AP dan haste kepada ${name([duo.ally])} di bot lane.`);
  }
  if (autoLane.length) favor(["3047", "6662"], 6, `Armor bantu masa trade dengan ${name(autoLane)}.`);
  if (job.pokeLane.length) favor(["3009", "6655", "3095"], 7,
    `Lawan ${name(job.pokeLane)}, ambil trade pendek dan bergerak semula sebelum poke seterusnya.`);
  if (job.allIn.length) favor(["6657", "6692", "6610", "3190"], 7,
    `Utamakan ketahanan dalam trade bila ${name(job.allIn)} boleh terus masuk.`);
  if (job.solo) favor(["3053", "6610", "6631", "3190", "2502", "6665"], 12,
    "Kau seorang yang pegang depan. Beli masa untuk kawan susul sebelum tambah damage.");
  if (job.magic.length >= 2 && job.magic.length > physical.length)
    favor(["6664", "2504", "3111", "3065", "3091"], 10, `MR bantu kau bertahan lawan ${name(job.magic)}.`);
  if (job.autos.length >= 2) favor(["6662", "3742", "3075", "3110"], 9,
    `Armor bantu tahan auto daripada ${name(job.autos)}.`);
  if (job.front.length >= 2) favor(["6694", "3302", "2503", "4633"], 11,
    `Bersedia untuk fight panjang kalau ${name(job.front)} jadi sasaran pertama.`);
  if (hpTargets.length && !job.solo) favor(["3153"], 12,
    `On-hit ikut HP semasa berbaloi kalau ${name(hpTargets)} kumpul HP dan kau boleh terus auto.`);
  if (healing.length) favor(["6609"], 14, `Kenakan physical damage pada ${name(healing)} untuk kurangkan heal mereka.`);
  const divePivot = `${name(dive)} boleh masuk ke arah kau. Dahulukan perlindungan kalau kau jadi sasaran pertama. Kalau kawan boleh peel, tambah damage dulu.`;
  if (job.exposed && dive.length) favor(["3026", "3157", "6673", "3053", "6333"], 16, divePivot);
  if (job.cover.length && family === "marksman")
    favor(["3031", "3046", "3124", "3006", "3161"], 5, `${name(job.cover)} boleh jaga ruang untuk kau terus serang.`);
  if (job.allyAutos.length) favor(["3504"], 14, `Buff auto untuk ${name(job.allyAutos)} bila kau beri heal atau shield.`);
  if (alliedMages.length) favor(["6616"], 16, `Tambah AP dan haste untuk ${name(alliedMages)} bila kau bantu mereka.`);
  if (job.controls.length) favor(["3222"], 11, `Bersedia untuk bersihkan CC ${name(job.controls)} pada carry.`);
  const area = foes.filter(x => has(x, "aoe") || has(x, "aoeCC"));
  if (area.length) favor(["3190", "3107"], 15, `Damage kawasan ${name(area)} boleh kena beberapa kawan sekali.`);
  if (backline.length && job.threats.length && !area.length)
    favor(["3109"], 16, `Jaga ${name(backline)} bila ${name(job.threats)} fokus satu carry.`);
  if (job.setup.length) favor(["4645", "6676", "3050", "3152"], 6,
    `Susul CC ${name(job.setup)} sebelum sasaran sempat keluar.`);

  const start = role !== "Support" && role !== "Jungle" && front && job.pokeLane.length
    ? "1054" : route.start;
  if (!available(d.items[start], id)) return null;
  const items: string[] = [];
  const slots = [];
  const notes: string[] = [];
  const defense = ["3026", "3157", "6673", "3053", "3156", "6333", "3102", "3814"];
  const flex = supportTank ? ["3190", "3109", "3050", "3075", "3065", "3107", "3222", "2504"]
    : family === "marksman" && base.includes("3302")
      ? ["3026", "3091", "3153", "3124", "3302", "3072", "3156", "6609"]
      : flexItems[family];
  const boots = [base[1], "3047", "3111", "3009", "3158"];
  const core = base.filter((_, i) => i !== 1);
  const tear = core.find(k => k === "3003" || k === "3004");
  for (let group = 0; group < base.length; group++) {
    const allowed = (key: string) => available(d.items[key], id) && compatible(items, key);
    const remaining = core.filter(allowed);
    const tankScore = fighter && group >= 2 ? fighterDefense(d, id, foes, job.solo, items) : null;
    const candidates = group === 0 ? [base[0], ...first] : group === 1 ? boots
      : [...remaining, ...flex, signature, ...(tankScore ? tankOptions.map(t => t.id) : [])];
    const opening = group === 0;
    const preferred = group <= 1 ? base[group] : remaining[0];
    const choices = [...new Set(candidates)].filter(allowed).map(key => {
      const item = d.items[key];
      const why = key === signature && !job.triggerWhy ? kit.benefit + " " + itemAdvice[key] : itemAdvice[key];
      const choice = { id: key, why };
      const { fit, reasons, score } = evaluate(item, choice, priorities, id, foes, lane, friends, rules);
      // The core has a head start. Later picks can move forward with evidence.
      const position = remaining.indexOf(key);
      let value = score + (key === preferred ? (opening ? 12 : 8) : 0);
      if (group >= 2 && position >= 0) value += Math.max(1, 5 - 2 * position);
      if (tankScore) {
        const tank = tankScore(key);
        value += tank.score;
        if (tank.why) reasons.push(tank.why);
        if (position < 0 && !flex.includes(key) && key !== signature) value -= job.solo ? 6 : 22;
      }
      // One diver alone shouldn't replace haste/AS boots or consume every damage slot.
      if (group === 1 && key === preferred && !front) value += 4;
      if (group >= 2 && defense.includes(key) && items.some(k => defense.includes(k))) {
        value -= 14;
      }
      if (group >= 2 && family !== "tank" && family !== "enchanter" && key === "3026" &&
          (job.cover.length || !dive.length)) value -= 8;
      if (["3065", "2504", "4401", "3091", "3156", "6664"].includes(key) &&
          foes.length >= 4 && !job.magic.length && !foes.some(x => has(x, "mixed"))) value -= 20;
      if (["3075", "3143", "3742", "3068", "2502"].includes(key) &&
          foes.length >= 4 && !physical.length && !job.autos.length) value -= 20;
      if (key === "3084" && job.pokeLane.length) value -= 10;
      if (key === "3109" && !friends.length && group === 0) value -= 10;
      if (opening && key === signature && job.triggerWhy) value += 2;
      if (group === 2 && key === tear) value += 60;
      if (group === 2 && items[0] === "3004" && key === base[0]) value += 60;
      if (key === "3504" && alliedMages.length && !job.allyAutos.length) value -= 14;
      if (group >= 2 && key === "3084") value -= 25;
      if (key === "3153" && job.solo) value -= 10;
      if (group >= 2 && key === "3089") {
        const ap = items.reduce((sum, k) => sum + (itemStats(d.items[k])["Ability Power"] ?? 0), 0);
        if (ap >= 150) {
          value += 4;
          reasons.push(`Kau dah ada ${ap} AP daripada stat item. Passive Deathcap tambah AP berdasarkan jumlah AP kau.`);
        }
      }
      if (key === "3065" && !visage.recommended) value = -Infinity;
      return { choice, fit, reasons: [...new Set(reasons)], value };
    });
    choices.sort((a, b) => b.value - a.value);
    const best = choices.find(c => c.choice.id === purchases[group]) ??
      choices.find(x => Number.isFinite(x.value));
    if (!best) return null;
    const alternatives = choices.filter(c => c !== best).map(c => ({
      ...c.choice, why: c.choice.id === "3065" ? visage.why : [c.choice.why, c.reasons.at(-1)].filter(Boolean).join(" "),
    }));
    items.push(best.choice.id);
    const reasons = best.reasons;
    if (best === choices[0] && group === 2 && best.choice.id === tear)
      reasons.push("Dahulukan upgrade Tear yang kau mula stack awal supaya slot seterusnya boleh ikut ancaman lawan.");
    if (best !== choices[0]) reasons.unshift("Kau pilih item ni sendiri. App susun semula baki slot ikut pembelian kau.");
    slots.push({ group, choice: best.choice, reasons, fit: best.fit, alternatives });
  }
  if (items.includes("3003") || items.includes("3004")) notes.push("Ambil Tear of the Goddess masa recall awal untuk mula kumpul stack.");
  if (role === "Support") notes.push("Simpan satu slot untuk upgrade World Atlas bila quest support siap.");
  if (id === "Ezreal" && items.includes("3078") && items.includes("3004")) {
    notes.push("Q boleh aktifkan Spellblade dari jauh. Bila Tear cukup stack, Manamune bertukar jadi Muramana.");
  } else if (route.why && base.every((key, i) => items[i] === key)) notes.push(route.why);
  if (slots.some(s => s.reasons.includes(divePivot))) notes.push(divePivot);
  const frontlineSlot = fighter && job.solo
    ? slots.find(s => s.choice.id === "6665") ??
      slots.find(s => tankOptions.some(item => item.id === s.choice.id) && s.reasons.length)
    : undefined;
  const decision = frontlineSlot ?? slots.find(s => s.reasons.includes(divePivot)) ??
    slots.find(s => s.choice.id === signature && job.triggerWhy) ??
    slots.find(s => s.group !== 1 && s.reasons.length && s.choice.id !== base[s.group]) ??
    slots.find(s => s.group !== 1 && s.reasons.length) ?? slots[0];
  const fight = { duty: job.duty, pivot: job.pivot, why: job.why, ids: [decision.choice.id] };
  return { start, items, slots, job, notes, fight, settComparison: null };
}
