import type { Item } from "../data/types.ts";
export const growth = (level: number) =>
  (level - 1) * (0.7025 + 0.0175 * (level - 1));
export const cooldown = (base: number, haste: number) =>
  (base * 100) / (100 + haste);
export const resist = (r: number, percent = 0, flat = 0) =>
  r < 0 ? r : Math.max(0, r * (1 - percent) - flat);
export const mitigation = (r: number) =>
  r >= 0 ? 100 / (100 + r) : 2 - 100 / (100 - r);
export const effectiveHP = (hp: number, r: number) => hp / mitigation(r);
export const afterResist = (raw: number, r: number, percent = 0, flat = 0) =>
  raw * mitigation(resist(r, percent, flat));
export const softCap = (raw: number) =>
  raw < 220
    ? 110 + raw * 0.5
    : raw <= 415
      ? raw
      : raw <= 490
        ? 415 + (raw - 415) * 0.8
        : 475 + (raw - 490) * 0.5;
export const hpPortion = (
  max: number,
  current: number,
  rate: number,
  basis: "max" | "current" | "missing",
) =>
  rate *
  (basis === "max" ? max : basis === "current" ? current : max - current);
export const gain = (before: number, after: number) =>
  before ? ((after - before) * 100) / before : null;
export const expectedCrit = (raw: number, chance: number, mult: number) =>
  raw * (1 + chance * (mult - 1));
// Item 2501, patch 16.23.1. Includes the item's own HP.
export const tyrannyAD = (bonusHP: number) => bonusHP * 0.025;
export function itemStats(item?: Item) {
  const values: Record<string, number> = {};
  const html = item?.description.match(/<stats>([\s\S]*?)<\/stats>/)?.[1] ?? "";
  for (const match of html.matchAll(
    /<attention>([\d.]+)(%?)<\/attention>\s*([^<]+)/g,
  )) {
    values[(match[2] ? "%" : "") + match[3].trim()] =
      Number(match[1]) / (match[2] ? 100 : 1);
  }
  return values;
}
export interface Conditions {
  level: number;
  rank: number;
  targetHP: number;
  currentHP: number;
  armor: number;
  mr: number;
  bonusAD: number;
  ap: number;
  haste: number;
  hp: number;
  grit: number;
  feathers: number;
  energized: boolean;
  maxRetribution: boolean;
  evolved: boolean;
  ultRank: number;
  bonusAS: number;
  crit: number;
}
export const defaults: Conditions = {
  level: 11,
  rank: 3,
  targetHP: 2400,
  currentHP: 1800,
  armor: 85,
  mr: 55,
  bonusAD: 0,
  ap: 0,
  haste: 0,
  hp: 0,
  grit: 100,
  feathers: 3,
  energized: false,
  maxRetribution: false,
  evolved: false,
  ultRank: 2,
  bonusAS: 0,
  crit: 0,
};

// Only price stats with a single-stat component on this patch.
export function componentValue(item: Item, items: Record<string, Item>) {
  const s = itemStats(item);
  const bases = [
    "1052",
    "1036",
    "1028",
    "1029",
    "1033",
    "1042",
    "1018",
    "2022",
    "1001",
  ];
  return bases.reduce((sum, id) => {
    const component = items[id];
    if (!component?.gold.purchasable) return sum;
    const [name, value] = Object.entries(itemStats(component))[0] ?? [];
    return value && s[name]
      ? sum + (s[name] * component.gold.total) / value
      : sum;
  }, 0);
}
