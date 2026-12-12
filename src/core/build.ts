import { bloodmail, deadMansPlate, plans } from "../data/items.ts";
import type { Choice } from "../data/items.ts";
import { has } from "../data/intelligence.ts";
import { VERIFIED } from "../data/types.ts";
import type { Dataset, Priority, Role } from "../data/types.ts";
import { count } from "./draft.ts";
import { itemStats, componentValue, tyrannyAD } from "./math.ts";
import { itemRules, visagePlan } from "./composition.ts";
import { poolPlan, type DuoLane } from "./poolPlan.ts";
import { available, compatible, evaluate } from "./shop.ts";
export { available, compatible, evaluate } from "./shop.ts";
import { starterBuild } from "./starterBuild.ts";
import { planJob } from "./job.ts";
import { fighterDefense, tankOptions } from "./fighterDefense.ts";

// Keep the existing timing of Visage, Dead Man's Plate and Thornmail.
const settItems = new Set(plans.Sett.flat().map(choice => choice.id));
const newTankOptions = tankOptions.filter(choice => !settItems.has(choice.id));

export function build(
  d: Dataset,
  id: string,
  priorities: Priority[],
  foes: string[],
  lane: string | null,
  friends: string[],
  role: Role,
  duo?: DuoLane,
  purchases: Record<number, string> = {},
) {
  if (!d.champions[id]) return null;
  if (!plans[id] || d.version !== VERIFIED)
    return starterBuild(d, id, role, friends, foes, lane, priorities, duo, purchases);
  const job = planJob(d, id, role, friends, foes, lane, duo);
  const opponents = [lane, duo?.enemy].filter((x): x is string => !!x);
  const tactics = poolPlan(id, d.champions, opponents, friends, foes, duo?.ally);
  const fight = tactics.find(tactic => tactic.phase === "Teamfight");
  const visage = visagePlan(id, friends, foes, d.champions);
  const rules = itemRules(id, foes, lane, friends, d.champions, duo, tactics, visage);
  const slots: { group: number; choice: Choice; alternatives: Choice[]; fit: Priority[]; reasons: string[] }[] =
      [],
    used: string[] = [];
  for (const [group, baseOptions] of plans[id].entries()) {
    const defense = id === "Sett" && group >= 2 ? fighterDefense(d, id, foes, job.solo, used) : null;
    const candidates = group === 2 ? newTankOptions : tankOptions;
    const options = defense
      ? [...baseOptions, ...candidates.filter(tank => !baseOptions.some(c => c.id === tank.id))]
      : baseOptions;
    const pairIndex = options.indexOf(deadMansPlate);
    const priorHP = options.includes(bloodmail)
      ? used.reduce((sum, key) => sum + (itemStats(d.items[key]).Health ?? 0), 0)
      : 0;
    const choices = options
      .map((c, index) => ({ c, index: c === bloodmail ? pairIndex : index }))
      .filter(({ c }) => available(d.items[c.id], id) && compatible(used, c.id))
      .map(({ c, index }, eligibleIndex) => {
        const item = d.items[c.id],
          e = evaluate(item, c, priorities, id, foes, lane, friends, rules);
        const tank = defense?.(c.id);
        const extra = index >= baseOptions.length;
        const rank = extra ? baseOptions.length : pairIndex >= 0 ? index : eligibleIndex;
        return {
          c,
          fit: e.fit,
          reasons: tank?.why ? [...e.reasons, tank.why] : e.reasons,
          value: c.id === "3065" && !visage.recommended ? -Infinity :
            e.score + (tank?.score ?? 0) - (extra ? 8 : 0) +
            5 -
            rank * 2 +
            (c === bloodmail ? Math.min(8, tyrannyAD(priorHP) / 5) : 0) +
            Math.min(1.5, componentValue(item, d.items) / item.gold.total),
        };
      });
    choices.sort((a, b) => b.value - a.value);
    const best = choices.find(x => x.c.id === purchases[group]) ??
      choices.find(x => Number.isFinite(x.value));
    if (!best) continue;
    const rest = choices.filter(x => x !== best);
    slots.push({
      group, choice: best.c,
      fit: best.fit,
      reasons: best.reasons,
      alternatives: rest.map(({ c, reasons }) => c.id === "3065" ? { ...c, why: visage.why }
        : (id !== "Sett" || !baseOptions.includes(c)) && reasons.length
        ? { ...c, why: [c.why, ...reasons].join(" ") }
        : c),
    });
    used.push(best.c.id);
  }
  const isMage = ["TwistedFate", "Viktor"].includes(id);
  const start =
    role === "Support"
      ? "3865"
      : role === "Jungle"
        ? "1103"
        : id === "Sett" &&
            lane &&
            ((d.champions[lane]?.stats.attackrange ?? 0) > 300 || has(lane, "poke"))
          ? "1054"
          : isMage
            ? "1056"
            : "1055";
  const rushVisage = id === "Sett" && lane && has(lane, "magic") && visage.rush;
  const laneBurst = [lane, duo?.enemy].filter((x): x is string => !!x && has(x, "burst"));
  const divers = foes.filter(x => has(x, "dive"));
  const hasCover = friends.some(x => has(x, "peel") || has(x, "front"));
  const threats = divers.length >= 2 && !hasCover ? divers : laneBurst;
  const magicBurst = threats.some(x => has(x, "magic"));
  const physicalBurst = threats.some(x => has(x, "physical"));
  const earlyDefense = rushVisage
    ? slots.findIndex(s => s.choice.id === "3065")
    : slots.findIndex(({ choice }) =>
        (physicalBurst && ["3157", "3026"].includes(choice.id)) ||
        (magicBurst && ["3102", "3156"].includes(choice.id)));
  if (earlyDefense > 2) slots.splice(2, 0, ...slots.splice(earlyDefense, 1));
  if (earlyDefense < 0 && count(foes, "front") >= 2) {
    const pen = slots.findIndex((s) =>
      ["3036", "3033", "3135", "3071"].includes(s.choice.id),
    );
    if (pen > 2) slots.splice(2, 0, ...slots.splice(pen, 1));
  }
  slots.forEach((slot, i) => {
    const before = slots.slice(0, i).map((s) => s.choice.id);
    slot.alternatives = slot.alternatives.filter((c) =>
      compatible(before, c.id),
    );
  });
  const visibleSlots = role === "Support" ? slots.slice(0, 5) : slots;
  const pairSlot = visibleSlots.findIndex(({ choice, alternatives }) => {
    const rival = choice === bloodmail ? deadMansPlate : choice === deadMansPlate ? bloodmail : null;
    return rival && alternatives.includes(rival);
  });
  let settComparison = null;
  if (pairSlot >= 0) {
    const { choice, reasons, fit } = visibleSlots[pairSlot];
    const preferDamage = choice === bloodmail;
    const other = preferDamage ? deadMansPlate : bloodmail;
    const priorHP = visibleSlots.slice(0, pairSlot).reduce(
      (hp, slot) => hp + (itemStats(d.items[slot.choice.id]).Health ?? 0), 0,
    );
    const bloodStats = itemStats(d.items[bloodmail.id]);
    const fullHealthAD = bloodStats["Attack Damage"] + tyrannyAD(priorHP + bloodStats.Health);
    const why = reasons.join(" ") || choice.why;
    settComparison = {
      slot: pairSlot, choice, other, priorHP, fullHealthAD,
      why: fit.length ? why + " Kena dengan playstyle kau · " + fit.join(", ") + "." : why,
      switchWhen: preferDamage
        ? "Dahulukan Dead Man's Plate kalau auto atau burst physical buat kau tumbang sebelum sempat balas dengan W, atau kalau kau kerap kena kite masa nak masuk."
        : "Dahulukan Overlord's Bloodmail kalau kau dah boleh tahan damage physical dan kerap ada peluang kena W tengah masa jaga carry atau ikut CC kawan.",
    };
  }
  const defenseSlot = job.solo && id === "Sett"
    ? visibleSlots.find(s => newTankOptions.some(item => item.id === s.choice.id) && s.reasons.length)
    : undefined;
  return {
    slots: visibleSlots, job, notes: role === "Support" ? ["Simpan satu slot untuk upgrade World Atlas."] : [],
    fight: defenseSlot ? { duty: job.duty, why: job.why, pivot: job.pivot, ids: [defenseSlot.choice.id] } : fight,
    settComparison,
    start: available(d.items[start], id) ? start : null,
  };
}
