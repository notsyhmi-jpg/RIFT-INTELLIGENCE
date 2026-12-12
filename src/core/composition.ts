import { attackThreat, has, hpScalingFront, reducibleControl } from "../data/intelligence.ts";
import type { Champion } from "../data/types.ts";
import { bloodmail, deadMansPlate } from "../data/items.ts";
import { poolPlan } from "./poolPlan.ts";
import type { DuoLane } from "./poolPlan.ts";

// Ally-targeted heals or shields. The wider healing cohort includes self-healing.
const protectors = new Set("Bard Ivern Janna Karma Kayle LeeSin Lulu Lux Milio Morgana Nami Nidalee Orianna Rakan Renata Senna Seraphine Shen Sona Soraka Taric Thresh Yuumi".split(" "));
export const supportFor = (friends: string[]) => friends.filter(id => protectors.has(id));
export const pickNames = (ids: string[], roster: Record<string, Champion>) =>
  ids.slice(0, 2).map(id => roster[id]?.name ?? id).join(" dan ");

// A shield the champion could receive is not necessarily repeatable frontline support.
const sustainAllies = new Set(["Karma", "Soraka", "Sona", "Taric"]);
const lowMagicPressure = new Set("Alistar Blitzcrank Ivern Janna Leona Lulu Milio Nami Nautilus Rakan Rell Renata Sona Soraka Yuumi Zilean".split(" "));
const selfSustain = new Set("Aatrox Briar Darius DrMundo Illaoi Kayn Maokai Mordekaiser Nunu Olaf Renekton Swain Sylas Trundle Udyr Volibear Warwick Zaahen Zac".split(" "));
export function visagePlan(champ: string, friends: string[], foes: string[], roster: Record<string, Champion>) {
  const allies = friends.filter(id => sustainAllies.has(id));
  const magic = foes.filter(id => has(id, "magic") && !lowMagicPressure.has(id));
  const reject = (why: string) => ({ recommended: false, rush: false, why });
  if (magic.length < 2)
    return reject("Belum nampak cukup ancaman magic untuk utamakan Spirit Visage.");
  if (allies.length) {
    const why = "MR bantu tahan " + pickNames(magic, roster) + ". Spirit Visage kuatkan " +
      (champ === "Sett" ? "shield W kau dan " : "") +
      "heal atau shield daripada " + pickNames(allies, roster) + " kalau kau kerap dapat bantuan masa fight.";
    return { recommended: true, rush: true, why };
  }
  if (selfSustain.has(champ))
    return { recommended: true, rush: false, why: "MR bantu tahan " + pickNames(magic, roster) +
      ". Spirit Visage berbaloi kalau kau sempat guna sustain sendiri dalam fight panjang." };
  const reason = friends.includes("Lux") ? "W Lux kena lalu dekat kau untuk bagi shield."
    : friends.includes("Janna") ? "E Janna ada cooldown dan dia mungkin perlu shield carry."
    : "Belum nampak sumber heal atau shield yang konsisten untuk kau.";
  return reject(reason + " Simpan Spirit Visage sebagai alternatif kalau kau kerap dapat heal atau shield.");
}

type ItemRule = { ids: string[]; weight: number; why: string };
export function itemRules(champ: string, foes: string[], lane: string | null, friends: string[], roster: Record<string, Champion>, duo?: DuoLane,
  tactics = poolPlan(champ, roster, [lane, duo?.enemy].filter((x): x is string => !!x), friends, foes, duo?.ally),
  visage = visagePlan(champ, friends, foes, roster)) {
  const rules: ItemRule[] = [];
  const add = (ids: string[], weight: number, why: string) => rules.push({ ids, weight, why });
  const names = (ids: string[]) => pickNames(ids, roster);
  const frontline = foes.filter(id => has(id, "front"));
  const poke = foes.filter(id => has(id, "poke"));
  const healing = foes.filter(id => has(id, "healing"));
  const divers = foes.filter(id => has(id, "dive") && has(id, "physical"));
  const autos = foes.filter(id => has(id, "dps") && has(id, "physical"));
  const bootsThreats = foes.filter(attackThreat);
  const magic = foes.filter(id => has(id, "magic"));
  const magicLane = lane && has(lane, "magic");
  const allies = supportFor(friends);
  const physical = friends.filter(id => has(id, "physical"));
  const setup = friends.filter(id => has(id, "aoeCC"));
  const cover = friends.filter(id => has(id, "front") || has(id, "peel"));
  add(["3065"], visage.rush ? (champ === "Sett" ? 8 : 10) : 0, visage.why);
  if (magicLane || magic.length >= 3) {
    const threats = magicLane ? [lane, ...magic.filter(id => id !== lane)] : magic;
    const mrWeight = magicLane && champ === "Sett" ? 14 : magic.length >= 3 ? 10 : 4;
    add(["3111", "3102", "3156", "3065"], mrWeight,
      `Magic resist bantu kau tahan damage ${names(threats)}${magicLane ? " dari lane sampai teamfight" : " dalam teamfight"}.`);
  }
  if (divers.length)
    add(["3157", "3026", "3047", "3742"], 10, `Armor bantu bila ${names(divers)} masuk untuk cari kill.`);
  const cc = foes.filter(id => reducibleControl[id]);
  if (cc.length) {
    const effects = cc.map(id => `${reducibleControl[id]} ${names([id])}`).join(", ");
    const air = foes.filter(id => ["KSante", "Yone", "Malphite", "Alistar"].includes(id));
    const magicPoke = poke.filter(id => has(id, "magic"));
    const ccScore = Math.min(18, cc.length * 6 + (cc.some(id => ["Leona", "Amumu", "Lissandra", "Sejuani", "Morgana"].includes(id)) ? 4 : 0));
    add(["3111"], ccScore + (magicPoke.length ? 2 : 0),
      `Tenacity pendekkan ${effects}.` +
      (magicPoke.length ? ` MR juga bantu tahan poke ${names(magicPoke)}.` : "") +
      (air.length ? ` Airborne daripada ${names(air)} kekal sepanjang tempoh asal.` : ""));
  }
  if (champ === "Sett") {
    const hpTargets = foes.filter(id => hpScalingFront.has(id));
    const followUp = friends.filter(id => has(id, "engage") || has(id, "aoeCC"));
    const incoming = foes.filter(id => has(id, "dive") || has(id, "engage"));
    const carries = friends.filter(id => roster[id]?.tags.includes("Marksman") ||
      (has(id, "dps") && roster[id]?.stats.attackrange >= 300));
    const soloFront = friends.length === 4 && friends.every(id => roster[id] && !has(id, "front"));
    if (soloFront && (incoming.length || poke.length)) {
      const pressure = incoming.length
        ? `masa ${names(incoming)} masuk`
        : `bila team kena poke ${names(poke)}`;
      add(["6631"], 14, `Sett satu-satunya frontline ikut pick team kau. HP Stridebreaker besarkan had Grit dan slow kawasan bantu kau jaga ruang ${pressure}. BotRK lebih sesuai kalau kau boleh auto target yang kumpul HP berulang kali di side lane.`);
    }
    if (hpTargets.length)
      add(["3153"], hpTargets.length >= 2 ? 16 : 8,
        `Kalau ${names(hpTargets)} kumpul HP, auto dan dua pukulan Q boleh guna on-hit ikut HP semasa. Armor mereka masih kurangkan damage tu.`);
    else if (lane && frontline.includes(lane) && frontline.length >= 2)
      add(["3153"], 4, `Kalau kau banyak duel dengan ${names([lane])} di side lane dan sempat auto berkali-kali, on-hit BotRK boleh beri nilai. Semak pembelian HP lawan masa game.`);
    if (followUp.length && (incoming.length || frontline.length))
      add(["6631"], 9, `Ikut engage ${names(followUp)} dengan slow kawasan Stridebreaker. Bila lawan dah rapat, kau boleh susun E dan W untuk kena beberapa orang.`);
    if (incoming.length && carries.length)
      add(["6631"], 5, `Slow Stridebreaker boleh tahan ${names(incoming)} bila mereka masuk ke arah ${names(carries)}.`);
    const threats = foes.filter(id => has(id, "physical"));
    const ranged = threats.filter(id => roster[id]?.stats.attackrange >= 400 || has(id, "poke"));
    if (threats.length >= 3 || autos.length >= 2)
      add([deadMansPlate.id], 16, `Armor lindung kau daripada damage physical ${names(autos.length >= 2 ? autos : threats)} bila kau tahan barisan depan.`);
    if (ranged.length >= 2 && friends.length === 4 && !friends.some(id => has(id, "engage")))
      add([deadMansPlate.id], 8, `Team kau kurang pembuka fight. Movement Speed bantu kau rapat dengan ${names(ranged)}.`);
    if (allies.length || setup.length)
      add([bloodmail.id], 5, allies.length
        ? `Heal atau shield daripada ${names(allies)} boleh bagi kau masa untuk isi Grit dan balas dengan W.`
        : `CC daripada ${names(setup)} boleh tahan target dalam garisan tengah W kau.`);
    const sustainedCarries = friends.filter(id => has(id, "dps"));
    if (incoming.length && sustainedCarries.length)
      add([bloodmail.id], 5, `Bila ${names(incoming)} masuk ke arah ${names(sustainedCarries)}, kau boleh tunggu dekat carry dan balas dengan W.`);
  }
  if (bootsThreats.length >= 2 || (lane && bootsThreats.includes(lane)))
    add(["3047"], bootsThreats.length >= 3 ? 16 : 8,
      `Plating kurangkan damage serangan biasa ${names(bootsThreats)} bila mereka bebas auto kau.`);
  if (frontline.length >= 2)
    add(["3036", "3135", "3071", "6653"], 12, `${names(frontline)} boleh tahan posisi depan. Utamakan damage yang berkesan dalam fight panjang lawan frontline.`);
  if (frontline.length && physical.length >= 2)
    add(["3071"], 6, `Bila kau pecahkan armor ${names(frontline)} dengan Black Cleaver, damage physical ${names(physical)} pun dapat manfaat.`);
  if (healing.length)
    add(["3033", "3165", "3075"], 15, `Grievous Wounds bantu kawal healing ${names(healing)} bila kesan item aktif.`);
  if (poke.length) {
    add(["3009"], 4, `Movement Speed bantu kau elak poke ${names(poke)}.`);
    if (champ === "TwistedFate")
      add(["3094"], 5, `Range tambahan bagi ruang untuk Gold Card bila ${names(poke)} tekan dari jauh.`);
  }
  if (champ === "MissFortune" && setup.length)
    add(["6676"], 3, `CC kawasan ${names(setup)} boleh tahan sasaran dalam Bullet Time. Lethality bantu lawan sasaran berarmor rendah.`);
  if (champ !== "Sett" && cover.length && frontline.length)
    add(["6675", "3006", "3100"], 4, `${names(cover)} boleh lindung kau semasa kau selit auto pada ${names(frontline)}.`);
  for (const tactic of tactics)
    add(tactic.ids, tactic.weight, tactic.phase + " · " + tactic.why);
  return rules;
}
