import { VERIFIED } from "../data/types.ts";
import type { Dataset, Priority, Role, Rune } from "../data/types.ts";
import { deep, has } from "../data/intelligence.ts";
import { count } from "./draft.ts";
import { pickNames, supportFor } from "./composition.ts";
import { laneAllIn, poolPlan } from "./poolPlan.ts";
import type { DuoLane } from "./poolPlan.ts";
const paths: Record<string, string[]> = {
  Sorcery: ["ManaflowBand", "Transcendence", "GatheringStorm"],
  Precision: ["Triumph", "LegendAlacrity", "CoupDeGrace"],
  Domination: ["TasteOfBlood", "GrislyMementos", "UltimateHunter"],
  Resolve: ["Demolish", "SecondWind", "Overgrowth"],
};
const activation: Record<string, string> = {
  DarkHarvest:
    "Bila Dark Harvest ready, damage pada champion di bawah 50% HP kutip soul dan beri bonus damage.",
  Electrocute:
    "Kena tiga serangan atau skill berasingan dalam 3 saat. Lebih sesuai bila kau boleh sambung trade sampai proc.",
  ArcaneComet:
    "Skill yang kena hantar comet ke lokasi target. Poke dari jauh pun boleh proc, tapi musuh boleh bergerak keluar.",
  PhaseRush:
    "Bila kau buang 25% maximum HP champion musuh dalam burst, dapat Movement Speed dan slow resist untuk reposition.",
  FleetFootwork:
    "Gerak dan serang sampai cukup 100 Energy. Auto seterusnya bagi heal dan Movement Speed untuk keluar lepas trade.",
  Conqueror:
    "Kumpul stack dengan hit champion. Fight panjang bagi adaptive force dan heal bila stack penuh.",
  PressTheAttack:
    "Tiga auto berturut pada champion yang sama aktifkan bonus damage. Jangan tukar target terlalu awal.",
  LethalTempo:
    "Auto champion bagi stack Attack Speed. Bila cukup enam stack, auto dapat bonus adaptive damage.",
};
export function runePlan(
  d: Dataset,
  id: string,
  p: Priority[],
  foes: string[],
  lane: string | null,
  role: Role,
  buildIds: string[] = [],
  friends: string[] = [],
  duo?: DuoLane,
  compareAlternative = false,
) {
  if (d.version !== VERIFIED || !deep[id]) return null;
  const opponents = [lane, duo?.enemy].filter((x): x is string => !!x);
  const pokeLane = opponents.filter(x => has(x, "poke"));
  const laneThreats = opponents.filter(laneAllIn);
  const mage = id === "TwistedFate" || id === "Viktor",
    pressure = pokeLane.length > 0 || laneThreats.length > 0,
    dive = count(foes, "dive") > 0;
  const allies = supportFor(friends);
  const divers = foes.filter(enemy => has(enemy, "dive"));
  const exposed = id !== "Sett" && divers.length >= 2 && friends.length === 4 && !friends.some(ally => has(ally, "peel") || has(ally, "front"));
  const names = (ids: string[]) => pickNames(ids, d.champions);
  const fast = p.includes("Movement Speed"),
    defend =
      (id === "Sett" && allies.length > 0 && !!lane) ||
      pressure ||
      dive ||
      p.includes("Health") ||
      p.includes("Armor & Magic Resistance");
  const defaultKey =
    id === "Sett"
      ? "Conqueror"
      : mage
        ? fast || exposed
          ? "PhaseRush"
          : id === "Viktor" || pressure
            ? "ArcaneComet"
            : "Electrocute"
        : id === "Jhin" || p.includes("Sustain") || fast || exposed
          ? "FleetFootwork"
          : id === "Xayah" || p.includes("Attack Speed")
            ? "LethalTempo"
            : "PressTheAttack";
  const tactics = poolPlan(id, d.champions, opponents, friends, foes, duo?.ally);
  const votes = new Map<string, number>();
  for (const t of tactics) votes.set(t.rune, (votes.get(t.rune) ?? 0) + t.weight);
  if (fast || (!mage && (p.includes("Sustain") || p.includes("Attack Speed"))))
    votes.set(defaultKey, (votes.get(defaultKey) ?? 0) + 5);
  const shortTrade = id === "Sett" && buildIds[0] === "3153" && friends.some(x => has(x, "front")) &&
    foes.length >= 3 && foes.filter(x => has(x, "front")).length < 2;
  if (shortTrade) votes.set("PressTheAttack", 8);
  const ranked = [...votes].sort((a, b) => b[1] - a[1]);
  const recommended = ranked[0]?.[0] ?? defaultKey;
  const fallbackAlt =
    id === "Sett" && recommended === "PressTheAttack" ? "Conqueror" : recommended === "Conqueror"
      ? "PressTheAttack"
      : mage
        ? recommended === "Electrocute"
          ? "ArcaneComet"
          : "Electrocute"
        : recommended === "FleetFootwork"
          ? id === "Jhin"
            ? "Electrocute"
            : "PressTheAttack"
          : "FleetFootwork";
  const alternative = ranked[1]?.[0] ?? (fallbackAlt !== recommended ? fallbackAlt : "PressTheAttack");
  const key = compareAlternative ? alternative : recommended;
  const alt = compareAlternative ? recommended : alternative;
  const primary = d.runes.find((t) =>
    t.slots[0]?.runes.some((r) => r.key === key),
  );
  if (!primary || !paths[primary.key]) return null;
  const rowKeys = [key, ...paths[primary.key]];
  if (primary.key === "Sorcery" && fast) rowKeys[2] = "Celerity";
  if (primary.key === "Precision" && id === "Jhin")
    rowKeys[2] = "LegendBloodline";
  if (primary.key === "Precision" && count(foes, "front") >= 2)
    rowKeys[3] = "CutDown";
  if (primary.key === "Precision" && id === "Sett") rowKeys[3] = "LastStand";
  const secondary = d.runes.find(
    (t) =>
      t.key ===
      (defend
        ? "Resolve"
        : primary.key === "Sorcery"
          ? "Inspiration"
          : "Sorcery"),
  );
  if (!secondary || secondary.key === primary.key) return null;
  const sideKeys = defend
    ? [
        pokeLane.length ? "SecondWind" : "BonePlating",
        allies.length ? "Revitalize" : "Overgrowth",
      ]
    : secondary.key === "Inspiration"
      ? ["BiscuitDelivery", "CosmicInsight"]
      : [
          buildIds.includes("3009") || fast ? "Celerity" : "AbsoluteFocus",
          "GatheringStorm",
        ];
  const first = primary.slots.map((s, i) =>
    s.runes.find((r) => r.key === rowKeys[i]),
  );
  const second = secondary.slots
    .slice(1)
    .flatMap((s) => s.runes.filter((r) => sideKeys.includes(r.key)));
  if (first.some((r) => !r) || first.length !== 4 || second.length !== 2)
    return null;
  const shard1 = p.includes("Ability Haste")
    ? "Ability Haste +8"
    : !mage || p.includes("Attack Speed")
      ? "Attack Speed +10%"
      : "Adaptive Force +9";
  const shards = [
    shard1,
    fast ? "Move Speed +2.5%" : "Adaptive Force +9",
    pressure ? "Health +65" : "Health Scaling +10–180",
  ];
  const sums = [
    "SummonerFlash",
    role === "Jungle"
      ? "SummonerSmite"
      : dive
        ? "SummonerExhaust"
        : fast
          ? "SummonerHaste"
          : role === "Top" || role === "Mid"
            ? "SummonerTeleport"
            : "SummonerBarrier",
  ];
  const other =
    role === "Jungle"
      ? null
      : d.summoners[
          dive
            ? "SummonerBarrier"
            : pressure
              ? "SummonerExhaust"
              : "SummonerHeal"
        ];
  let keystoneWhy = activation[key];
  if (key === "Conqueror" && id === "Sett" && lane && !has(lane, "poke") && d.champions[lane]?.stats.attackrange < 300)
    keystoneWhy = `Lawan ${names([lane])} di lane, Sett boleh sambung auto dan Q untuk kumpul stack Conqueror dalam trade panjang.`;
  if (!tactics.length && exposed && (key === "FleetFootwork" || key === "PhaseRush"))
    keystoneWhy = `${names(divers)} boleh terus masuk ke arah kau. Movement Speed bila rune aktif bantu kau keluar dari jangkauan mereka.`;
  if (shortTrade && key === "PressTheAttack")
    keystoneWhy = "Ada frontline lain yang boleh pegang ruang. Auto dan dua tumbukan Q bantu Sett capai tiga hit pada target sama masa trade BotRK.";
  const defensiveWhy = sideKeys[0] === "SecondWind"
    ? `Second Wind bantu pulih lepas poke ${names(pokeLane)}.`
    : divers.length || laneThreats.length
      ? `Bone Plating bantu tahan serangan susulan bila ${names(divers.length ? divers : laneThreats)} masuk.`
      : "Bone Plating bantu tahan beberapa hit dalam satu trade.";
  return {
    primary,
    secondary,
    first: first as Rune[],
    second,
    shards,
    why: keystoneWhy,
    tactics: tactics.map(t => ({
      phase: t.phase, why: t.why, chosen: t.rune === key,
      rune: d.runes.flatMap(tree => tree.slots[0].runes).find(r => r.key === t.rune)?.name,
    })),
    alt: d.runes.flatMap((t) => t.slots[0].runes).find((r) => r.key === alt),
    altWhy: activation[alt],
    secondaryWhy: defend
      ? defensiveWhy + (allies.length ? ` Revitalize kuatkan heal atau shield yang kau terima daripada ${names(allies)} bila HP kau rendah.` : " Overgrowth tambah HP untuk fight kemudian.")
      : secondary.key === "Inspiration"
        ? "Biscuit Delivery bantu kau bertahan di lane. Cosmic Insight bagi akses lebih kerap kepada summoner spell dan active item."
        : (sideKeys.includes("Celerity")
          ? "Celerity tambah nilai bonus Movement Speed untuk kite."
          : "Absolute Focus bantu damage selagi HP kau tinggi.") + " Gathering Storm tambah damage untuk fight lewat.",
    spells: sums
      .map((k) => d.summoners[k])
      .filter((s) => s?.modes.includes("CLASSIC")),
    other: other?.modes.includes("CLASSIC") ? other : null,
    sumWhy:
      role === "Jungle"
        ? "Smite untuk jungle dan contest objektif."
        : dive
          ? "Exhaust boleh kurangkan ancaman burst bila diver commit."
          : fast
            ? "Ghost bagi movement speed lebih lama untuk kejar atau kite."
            : role === "Mid" || role === "Top"
              ? "Teleport bagi pilihan balik ke lane atau sambung tekanan side lane."
              : "Barrier bagi shield untuk tahan trade.",
  };
}
