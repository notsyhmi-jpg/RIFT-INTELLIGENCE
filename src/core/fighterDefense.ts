import { attackThreat, has } from "../data/intelligence.ts";
import { itemAdvice } from "../data/itemDecisions.ts";
import type { Dataset } from "../data/types.ts";
import { pickNames } from "./composition.ts";
import { itemStats } from "./math.ts";

const armor = ["2502", "3143", "3075", "3742"];
const magicResist = ["2504", "4401", "3065"];
export const tankOptions = ["6665", ...armor, ...magicResist].map(id => ({ id, why: itemAdvice[id] }));
const critCarry = new Set("Aphelios Caitlyn Draven Jhin Jinx Samira Sivir Tristana Tryndamere Xayah Yasuo Yone Yunara Zeri".split(" "));

// Estimate threats from the draft. Neither purchased enemy items nor combat duration are known.
export function fighterDefense(d: Dataset, id: string, foes: string[], solo: boolean, owned: string[]) {
  const physical = foes.filter(x => has(x, "physical"));
  const magic = foes.filter(x => has(x, "magic"));
  const mixed = foes.filter(x => has(x, "mixed"));
  const autos = foes.filter(attackThreat);
  const crit = foes.filter(x => critCarry.has(x));
  const melee = foes.filter(x => d.champions[x]?.stats.attackrange < 300);
  const sustained = magic.filter(x => has(x, "dps") || ["Brand", "Lillia", "Mordekaiser", "Swain", "Singed"].includes(x));
  const both = (physical.length > 0 && magic.length > 0 || mixed.length >= 2) &&
    physical.length < 4 && magic.length < 4;
  const frontline = foes.filter(x => has(x, "front"));
  const prolonged = frontline.length >= 2 || foes.filter(x => has(x, "dps")).length >= 2 ||
    (melee.length >= 3 && frontline.length > 0);
  const held = owned.filter(k => tankOptions.some(option => option.id === k));
  const stats = owned.map(k => itemStats(d.items[k]));
  const priorArmor = stats.reduce((sum, s) => sum + (s.Armor ?? 0), 0);
  const priorMR = stats.reduce((sum, s) => sum + (s["Magic Resist"] ?? 0), 0);
  const resists = priorArmor + priorMR;
  const mainThreats = [physical[0], magic[0]].filter(Boolean);
  const names = (ids: string[]) => pickNames(ids, d.champions);
  const reason = solo ? `${d.champions[id].name} seorang yang pegang frontline. ` : "";
  const scores = new Map<string, { weight: number; why: string }>();
  function prefer(key: string, weight: number, why: string) {
    scores.set(key, { weight, why: reason + why });
  }
  if (both && prolonged) {
    const threats = mainThreats.length === 2 ? mainThreats : mixed;
    const ready = owned.length >= 3 && (resists >= 40 || owned.length >= 4);
    const hp = stats.reduce((sum, s) => sum + (s.Health ?? 0), 0);
    const weight = frontline.length >= 2 || (resists >= 40 && hp >= 1400) ? 38 : 10;
    prefer("6665", ready ? weight : 5,
      `Lawan ${names(threats)}, Jak'Sho bagi armor dan MR untuk fight panjang. ` +
      (resists ? `Item sebelum ni dah beri ${priorArmor} armor dan ${priorMR} MR. ` : "") +
      "Kalau kau selalu tumbang sebelum 5 saat, beli resist khusus untuk damage yang kena dulu.");
  }
  if (physical.length >= 3 || autos.length >= 2) {
    if (crit.length >= 2) prefer("3143", 31,
      `Kalau ${names(crit)} beli crit, Randuin’s kurangkan damage crit. Pilih armor lain kalau mereka fokus on-hit.`);
    if (melee.length >= 2 && prolonged) prefer("2502", 25,
      `Bila ${names(melee)} kekal dekat, Unending Despair boleh pulihkan HP semasa kau tahan ruang.`);
    if (autos.length >= 2) prefer("3742", 9,
      `Armor dan gerakan bantu kau rapat dengan ${names(autos)} bila kena kite.`);
    const healers = autos.filter(x => has(x, "healing"));
    if (healers.length) prefer("3075", 19,
      `Thornmail kurangkan heal ${names(healers)} hanya bila mereka auto kau.`);
  }
  if (magic.length >= 3 && physical.length + mixed.length < 2) {
    if (sustained.length) prefer("4401", 30,
      `Magic damage berulang daripada ${names(sustained)} boleh aktifkan MR tambahan Force of Nature.`);
    const burst = magic.filter(x => has(x, "poke") || has(x, "burst"));
    if (burst.length) prefer("2504", 28,
      `Shield magic Kaenic Rookern bantu serap combo awal ${names(burst)}. Undur antara fight untuk pulihkan shield.`);
    if (!burst.length && !sustained.length) prefer("3065", 12, `Tambah MR untuk tahan ${names(magic)}.`);
  }
  return (key: string) => {
    if (!tankOptions.some(option => option.id === key)) return { score: 0, why: "" };
    const match = scores.get(key);
    // Keep the first damage core. Dedicated tanks can already share the incoming pressure.
    const priority = solo ? 1 : 0.15;
    let score = (match?.weight ?? 0) * priority;
    if (held.length >= (solo ? 2 : 1)) score -= 32;
    if (held.some(k => armor.includes(k)) && armor.includes(key) && physical.length < 4) score -= 14;
    if (held.some(k => magicResist.includes(k)) && magicResist.includes(key) && magic.length < 4) score -= 14;
    if (key === "6665" && (!both || !prolonged || owned.length < 3)) score -= 15;
    if (key === "6665" && owned.length === 3 && resists < 40) score -= 10;
    if (key === "3075" && !autos.length) score -= 16;
    if (key === "3143" && !crit.length) score -= 12;
    if (physical.length >= 4 && magicResist.includes(key)) score -= 25;
    if (magic.length >= 4 && armor.includes(key)) score -= 25;
    return { score, why: match?.why ?? "" };
  };
}
