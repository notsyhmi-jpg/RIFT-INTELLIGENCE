import { groups, type Choice } from "../data/items.ts";
import type { Item, Priority } from "../data/types.ts";
import { itemRules } from "./composition.ts";
import { itemStats } from "./math.ts";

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
