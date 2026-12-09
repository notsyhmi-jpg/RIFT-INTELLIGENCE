import { VERIFIED } from "../data/types.ts";
import type { Champion, Item } from "../data/types.ts";
import { deep } from "../data/intelligence.ts";
import {
  afterResist,
  cooldown,
  effectiveHP,
  expectedCrit,
  growth,
  hpPortion,
  itemStats,
  softCap,
  tyrannyAD,
} from "./math.ts";
import type { Conditions } from "./math.ts";
const growthAD: Record<string, number> = {
  TwistedFate: 2.5,
  Viktor: 3,
  Sett: 4,
  Jhin: 4.4,
  MissFortune: 2.4,
  Xayah: 3.5,
};
const ratios: Record<string, number> = {
  TwistedFate: 0.651,
  Viktor: 0.658,
  Sett: 0.625,
  Jhin: 0,
  MissFortune: 0.656,
  Xayah: 0.658,
};
export function calculate(
  version: string,
  c: Champion,
  item: Item | undefined,
  a: Conditions,
  spellblade = false,
): Record<string, number> | null {
  if (version !== VERIFIED || !deep[c.id]) return null;
  const s = itemStats(item),
    stat = (key: string) => s[key] ?? 0;
  const g = growth(a.level),
    r = a.rank - 1,
    base = c.stats;
  const hp = base.hp + g * base.hpperlevel + a.hp + stat("Health");
  const armor = base.armor + g * base.armorperlevel + stat("Armor"),
    mr = base.spellblock + g * base.spellblockperlevel + stat("Magic Resist");
  const ap =
    (a.ap + stat("Ability Power")) *
    (item?.name === "Rabadon's Deathcap" ? 1.3 : 1);
  const baseAD = base.attackdamage + g * growthAD[c.id];
  const as = a.bonusAS / 100 + stat("%Attack Speed"),
    crit = Math.min(1, a.crit / 100 + stat("%Critical Strike Chance")),
    critMult = 2 + stat("%Critical Strike Damage");
  const isBloodmail = item?.name === "Overlord's Bloodmail";
  const tyranny = isBloodmail ? tyrannyAD(a.hp + stat("Health")) : 0;
  const rawAD = (baseAD + a.bonusAD + stat("Attack Damage") + tyranny) *
    (isBloodmail && a.maxRetribution ? 1.1 : 1);
  const jhinLevel =
    0.04 +
    0.01 * Math.min(a.level - 1, 8) +
    0.02 * Math.max(0, Math.min(2, a.level - 9)) +
    0.04 * Math.max(0, a.level - 11);
  const ad =
    c.id === "Jhin" ? rawAD * (1 + jhinLevel + 0.35 * crit + 0.3 * as) : rawAD;
  const bonus = ad - baseAD,
    spd = (base.movespeed + stat("Move Speed")) * (1 + stat("%Move Speed"));
  const spell = c.spells[deep[c.id].spell],
    cd = spell.cooldown[r],
    haste = a.haste + stat("Ability Haste");
  const rows: Record<string, number> = {};
  const hit = (name: string, raw: number, type: "Physical" | "Magic") => {
    rows[name + " · raw"] = raw;
    rows[name + " · lepas " + (type === "Magic" ? "MR" : "armor")] =
      type === "Magic"
        ? afterResist(
            raw,
            a.mr,
            stat("%Magic Penetration"),
            stat("Magic Penetration"),
          )
        : afterResist(
            raw,
            a.armor,
            stat("%Armor Penetration"),
            stat("Lethality"),
          );
  };
  switch (c.id) {
    case "TwistedFate":
      hit("Q · satu kad", 60 + 45 * r + 0.85 * ap + 0.5 * bonus, "Magic");
      hit(
        "W · Gold Card",
        (15 + 7.5 * r + ad + 0.5 * ap) * (1 + 0.25 * crit),
        "Magic",
      );
      hit(
        "W · Red Card",
        (30 + 15 * r + ad + 0.7 * ap) * (1 + 0.35 * crit),
        "Magic",
      );
      hit(
        "W · Blue Card",
        (40 + 20 * r + ad + ap) * (1 + 0.575 * crit),
        "Magic",
      );
      rows["Gold Card · stun asas (s)"] = 1 + 0.25 * r;
      rows["Blue Card · mana pulih"] = 70 + 20 * r;
      hit("E · proc keempat", 65 + 25 * r + 0.4 * ap + 0.2 * bonus, "Magic");
      break;
    case "Sett": {
      const grit = (hp * 0.5 * a.grit) / 100;
      rows["Had Grit"] = hp * 0.5;
      rows["W · shield awal"] = grit;
      const w = 80 + 20 * r + grit * (0.25 + 0.0025 * bonus);
      rows["W · tengah, true damage"] = w;
      hit("W · tepi", w, "Physical");
      hit(
        "Q · bonus satu tumbukan",
        10 + 10 * r + a.targetHP * (0.01 + (0.0001 + 0.00005 * r) * ad),
        "Physical",
      );
      break;
    }
    case "Viktor":
      hit("Q · missile", 60 + 15 * r + 0.4 * ap, "Magic");
      hit("Q · empowered attack", 20 + 25 * r + 0.5 * ap + ad, "Magic");
      hit("E · laser", 70 + 40 * r + 0.5 * ap, "Magic");
      if (a.evolved)
        hit("E · letupan kedua kena", 20 + 30 * r + 0.8 * ap, "Magic");
      rows["Q · bahagian shield dari AP"] = 0.2 * ap;
      rows["Q evolve · bahagian shield dari AP"] = 1.6 * 0.2 * ap;
      hit("R · hit awal", 100 + 75 * (a.ultRank - 1) + 0.6 * ap, "Magic");
      hit(
        "R · satu tick susulan",
        65 + 40 * (a.ultRank - 1) + 0.35 * ap,
        "Magic",
      );
      break;
    case "Jhin": {
      const missing = hpPortion(
        a.targetHP,
        a.currentHP,
        a.level < 6 ? 0.15 : a.level < 11 ? 0.2 : 0.25,
        "missing",
      );
      hit("Peluru keempat · bonus missing HP", missing, "Physical");
      hit(
        "Peluru keempat · crit + missing HP",
        ad * 0.75 * critMult + missing,
        "Physical",
      );
      const ult =
        (64 * a.ultRank + 0.25 * ad) * (1 + 3 * (1 - a.currentHP / a.targetHP));
      hit("R · satu peluru biasa", ult, "Physical");
      hit("R · peluru keempat", 2 * ult, "Physical");
      rows["AD tambahan dari Whisper"] = ad - rawAD;
      rows["Crit · bonus MS sementara (%)"] = 100 * (0.14 + 0.44 * as);
      hit(
        "Q · hit pertama",
        44 + 25 * r + (0.44 + 0.075 * r) * ad + 0.6 * ap,
        "Physical",
      );
      break;
    }
    case "MissFortune": {
      hit("Q · hit pertama", 20 + 25 * r + ad + 0.35 * ap, "Physical");
      hit(
        "Q · bounce crit, hit pertama bunuh minion",
        (20 + 25 * r + ad + 0.35 * ap) * (1 + 0.5 * (critMult - 1)),
        "Physical",
      );
      rows["W aktif · Attack Speed"] = Math.min(
        3.003,
        base.attackspeed +
          ratios[c.id] *
            (as + (base.attackspeedperlevel * g) / 100 + 0.4 + 0.15 * r),
      );
      const wave = 20 + 10 * (a.ultRank - 1) + 0.6 * ad + 0.25 * ap;
      hit("R · satu wave biasa", wave, "Physical");
      hit(
        "R · semua wave, purata crit",
        expectedCrit(wave, crit, 1 + 0.45 * (critMult - 1)) *
          (12 + 2 * a.ultRank),
        "Physical",
      );
      break;
    }
    case "Xayah": {
      const feather =
        (50 + 15 * r + 0.4 * bonus) * (1 + 0.5 * crit * (critMult - 1));
      hit("E · feather pertama", feather, "Physical");
      // Bounded to 1–5 feathers to avoid extrapolating the falloff floor.
      hit(
        "E · " + a.feathers + " feather kena",
        feather * a.feathers * (1 - (0.05 * (a.feathers - 1)) / 2),
        "Physical",
      );
      break;
    }
  }
  if (item?.name === "Rapid Firecannon") {
    hit("Energized · bonus satu hit", a.energized ? 40 : 0, "Magic");
    rows["Range satu auto"] =
      base.attackrange +
      (a.energized ? Math.min(150, base.attackrange * 0.35) : 0);
  } else rows["Range satu auto"] = base.attackrange;
  if (item?.name === "Lich Bane")
    hit(
      "Spellblade · satu proc",
      spellblade ? 0.75 * baseAD + 0.45 * ap : 0,
      "Magic",
    );
  if (item?.name === "Blade of The Ruined King")
    hit(
      "On-hit · HP semasa target",
      hpPortion(
        a.targetHP,
        a.currentHP,
        base.attackrange < 300 ? 0.09 : 0.06,
        "current",
      ),
      "Physical",
    );
  if (item?.name === "Youmuu's Ghostblade")
    rows["MS di luar combat"] = softCap(
      (base.movespeed +
        stat("Move Speed") +
        (base.attackrange >= 300 ? 10 : 20)) *
        (1 + stat("%Move Speed")),
    );
  rows[spell.name + " · cooldown (s)"] = cooldown(cd, haste);
  rows["Maximum HP"] = hp;
  rows["Armor"] = armor;
  rows["Magic Resistance"] = mr;
  rows["Effective HP · physical"] = effectiveHP(hp, armor);
  rows["Effective HP · magic"] = effectiveHP(hp, mr);
  rows["AP"] = ap;
  rows["Total AD"] = ad;
  rows["Bonus AD"] = bonus;
  rows["Crit chance (%)"] = crit * 100;
  rows["Attack Speed · asas + stat"] =
    c.id === "Jhin"
      ? 0.625 * (1 + 0.03 * g)
      : base.attackspeed +
        ratios[c.id] * (as + (base.attackspeedperlevel * g) / 100);
  if (c.id === "Xayah" || c.id === "MissFortune") {
    const attacks = Math.ceil(
      4 * Math.min(3.003, rows["Attack Speed · asas + stat"]),
    );
    rows["Auto kena dalam 4s"] = attacks;
    hit(
      "Auto sahaja · purata DPS 4s",
      (attacks * expectedCrit(ad, crit, critMult)) / 4,
      "Physical",
    );
  }
  rows["MS kekal · raw"] = spd;
  rows["MS kekal · lepas soft cap"] = softCap(spd);
  return rows;
}
