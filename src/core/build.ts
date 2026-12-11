import { bloodmail, deadMansPlate, groups, plans } from "../data/items.ts";
import type { Choice } from "../data/items.ts";
import { has } from "../data/intelligence.ts";
import { VERIFIED } from "../data/types.ts";
import type { Dataset, Item, Priority, Role } from "../data/types.ts";
import { count } from "./draft.ts";
import { itemStats, componentValue, tyrannyAD } from "./math.ts";
import { itemRules, supportFor } from "./composition.ts";
import { poolPlan, type DuoLane } from "./poolPlan.ts";
export const available = (i: Item | undefined, id: string) =>
  !!(
    i?.maps["11"] &&
    i.gold.purchasable &&
    i.inStore !== false &&
    (!i.requiredChampion || i.requiredChampion === id) &&
    !i.requiredAlly &&
    !i.specialRecipe
  );
export const compatible = (ids: string[], id: string) =>
  !ids.includes(id) &&
  !groups.some((g) => g.includes(id) && ids.some((x) => g.includes(x)));
const statNames: Record<Priority, string[]> = {
  Damage: ["Attack Damage", "Ability Power", "%Critical Strike Chance"],
  "Movement Speed": ["Move Speed", "%Move Speed"],
  Health: ["Health"],
  "Armor & Magic Resistance": ["Armor", "Magic Resist"],
  "Ability Haste": ["Ability Haste"],
  "Attack Speed": ["%Attack Speed"],
  Sustain: ["%Life Steal", "%Base Health Regen"],
  Penetration: [
    "%Magic Penetration",
    "Magic Penetration",
    "%Armor Penetration",
    "Lethality",
  ],
};
export function evaluate(
  item: Item,
  choice: Choice,
  priority: Priority[],
  champ: string,
  foes: string[],
  lane: string | null,
  friends: string[],
  rules = itemRules(champ, foes, lane, friends, {}),
) {
  const stats = itemStats(item),
    key = choice.id;
  const fit = priority.filter((p) => statNames[p].some((s) => stats[s] > 0));
  let score = fit.length * 3;
  if (priority.includes("Sustain") && key === "6657") score += 3;
  const matches = rules.filter(rule => rule.ids.includes(key));
  for (const rule of matches) score += rule.weight;
  if (key === "4629" && champ === "TwistedFate" && fit.length >= 2) score += 3;
  return { score, fit, reasons: matches.map(rule => rule.why) };
}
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
  if (!plans[id] || d.version !== VERIFIED) return null;
  const opponents = [lane, duo?.enemy].filter((x): x is string => !!x);
  const tactics = poolPlan(id, d.champions, opponents, friends, foes, duo?.ally);
  const fight = tactics.find(tactic => tactic.phase === "Teamfight");
  const rules = itemRules(id, foes, lane, friends, d.champions, duo, tactics);
  const slots: { group: number; choice: Choice; alternatives: Choice[]; fit: Priority[]; reasons: string[] }[] =
      [],
    used: string[] = [];
  for (const [group, options] of plans[id].entries()) {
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
        return {
          c,
          fit: e.fit,
          reasons: e.reasons,
          value:
            e.score +
            5 -
            (pairIndex >= 0 ? index : eligibleIndex) * 2 +
            (c === bloodmail ? Math.min(8, tyrannyAD(priorHP) / 5) : 0) +
            Math.min(1.5, componentValue(item, d.items) / item.gold.total),
        };
      });
    choices.sort((a, b) => b.value - a.value);
    if (!choices.length) continue;
    const best = choices.find(x => x.c.id === purchases[group]) ?? choices[0];
    const rest = choices.filter(x => x !== best);
    slots.push({
      group, choice: best.c,
      fit: best.fit,
      reasons: best.reasons,
      alternatives: rest.map(({ c, reasons }) => id !== "Sett" && reasons.length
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
  const rushVisage = id === "Sett" && lane && has(lane, "magic") && count(foes, "magic") >= 2 && supportFor(friends).length > 0;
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
  return {
    slots: visibleSlots,
    fight,
    settComparison,
    start: available(d.items[start], id) ? start : null,
  };
}
