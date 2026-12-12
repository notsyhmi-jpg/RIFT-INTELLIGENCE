import { blindPicks } from "../data/blindPicks.ts";
import { autofillStarters, damage, deep, has, lanes } from "../data/intelligence.ts";
import type { Trait } from "../data/intelligence.ts";
import { mastery, roles } from "../data/types.ts";
import type { Profile, Champion, Priority } from "../data/types.ts";
export const weights = {
  early: 8,
  mid: 8,
  late: 8,
  fight: 12,
  front: 10,
  engage: 10,
  peel: 10,
  tank: 8,
  pick: 6,
  split: 5,
  balance: 7,
  objective: 8,
};
export const labels = {
  early: "Early game",
  mid: "Mid game",
  late: "Late game",
  fight: "Teamfight",
  front: "Frontline",
  engage: "Engage & CC",
  peel: "Peel carry",
  tank: "Anti-tank",
  pick: "Cari pick",
  split: "Split push",
  balance: "Balance AD/AP",
  objective: "Kawal objektif",
};
export type Category = keyof typeof weights;
export const count = (ids: string[], t: Trait) =>
  ids.filter((id) => has(id, t)).length;
const clamp = (n: number) => Math.max(0, Math.min(100, n));
function team(ids: string[], enemy: string[]) {
  const known = ids.filter(
    (id) => damage(id) !== "Belum pasti" || Object.hasOwn(deep, id),
  );
  const n = known.length;
  const k = (t: Trait) => count(known, t);
  const cap = (t: Trait) => Math.min(1, k(t) / Math.min(2, n || 1));
  const share = (t: Trait) => (n ? k(t) / n : 0);
  const physical = k("physical"),
    magic = k("magic"),
    mixed = k("mixed");
  const balance =
    ((Math.min(physical, magic) + mixed * 0.5) / Math.max(1, n)) * 200;
  const aoeCombo =
    k("aoeCC") > 0 &&
    known.some(
      (x) => has(x, "aoe") && known.some((y) => y !== x && has(y, "aoeCC")),
    );
  const scores = {
    early: 30 + 65 * share("early"),
    mid: 35 + 35 * cap("roam") + 25 * cap("catch"),
    late: 30 + 65 * share("late"),
    fight: 25 + 45 * cap("aoe") + (aoeCombo ? 25 : 0),
    front: 15 + 70 * cap("front"),
    engage: 15 + 75 * cap("engage"),
    peel:
      20 +
      65 * cap("peel") +
      (count(enemy, "dive") ? 10 * cap("safe") - 10 * (1 - cap("peel")) : 0),
    tank:
      20 +
      50 * cap("tankkill") +
      25 * cap("dps") -
      (count(enemy, "front") >= 2 ? 15 * (1 - cap("tankkill")) : 0),
    pick: 20 + 65 * cap("catch"),
    split: 15 + 70 * cap("split"),
    balance,
    objective: 25 + 35 * cap("dps") + 25 * cap("wave") + 10 * cap("front"),
  };
  for (const key of Object.keys(scores) as Category[])
    scores[key] = clamp(scores[key]);
  const styles: [string, number, string][] = [
    [
      "Wombo combo",
      aoeCombo ? 3 : 0,
      "Tunggu CC kawasan kena dulu, baru lapis AoE.",
    ],
    [
      "Front-to-back",
      k("front") && k("dps") ? 2 : 0,
      "Biar frontline buka ruang dan carry hit target paling dekat.",
    ],
    [
      "Dive",
      k("dive"),
      "Cari flank lepas vision bersih. Masuk sekali dengan follow-up.",
    ],
    [
      "Poke & siege",
      k("poke"),
      "Cucuk dari jauh sebelum mula objektif. Simpan ruang untuk berundur.",
    ],
    [
      "Cari pick",
      k("catch"),
      "Sapu vision, tangkap satu target dan tukar pick jadi objektif.",
    ],
    [
      "Split push",
      k("split"),
      "Tekan side lane masa team boleh pegang mid tanpa engage.",
    ],
    [
      "Tekanan awal",
      k("early"),
      "Cari lane priority awal untuk contest sungai bersama jungle.",
    ],
    ["Late scaling", k("late"), "Jaga wave dan elak contest tanpa item spike."],
  ];
  styles.sort((a, b) => b[1] - a[1]);
  const sorted = (Object.keys(weights) as Category[]).sort(
    (a, b) => scores[b] - scores[a],
  );
  return {
    ids,
    n,
    scores,
    physical,
    magic,
    mixed,
    unknown: ids.length - n,
    trueDamage: ids.filter((id) => has(id, "trueDamage")),
    style: styles[0][1] ? styles[0][0] : "Belum jelas",
    plan: styles[0][1]
      ? styles[0][2]
      : "Tambah pick untuk nampak cara team boleh main.",
    strength: sorted[0],
    weak: sorted.at(-1)!,
    aoeCombo,
    total: sorted.reduce((v, key) => v + (weights[key] * scores[key]) / 100, 0),
  };
}
export function analyze(p: Profile) {
  const ids = (i: number) =>
    p.picks.slice(i, i + 5).filter((v): v is string => !!v);
  const ally = team(ids(0), ids(5)),
    enemy = team(ids(5), ids(0));
  const gap = ally.total - enemy.total;
  const verdict =
    Math.min(ally.n, enemy.n) < 2
      ? "Belum cukup pick"
      : Math.abs(gap) < 4
        ? "Draft agak seimbang"
        : gap > 0
          ? "Team kau ada kelebihan"
          : "Musuh ada kelebihan";
  return {
    ally,
    enemy,
    gap,
    verdict,
    filled: ally.ids.length + enemy.ids.length,
  };
}
export function matchup(
  id: string,
  foes: string[],
  friends: string[],
  lane: string | null,
  champs: Record<string, Champion>,
) {
  const divers = foes.filter((x) => has(x, "dive")),
    tanks = foes.filter((x) => has(x, "front")),
    poke = foes.filter((x) => has(x, "poke"));
  const names = (xs: string[]) =>
    xs.map((x) => champs[x]?.name ?? x).join(", ");
  const notes: string[] = [];
  if (id === "Sett" && lane && (champs[lane]?.stats.attackrange ?? 0) > 300)
    notes.push(
      names([lane]) +
        " boleh kite Sett di lane. Guna semak supaya dia kena ambil risiko kalau nak harass.",
    );
  if (id === "MissFortune" && count(friends, "aoeCC"))
    notes.push(
      names(friends.filter((x) => has(x, "aoeCC"))) +
        " boleh kunci kawasan untuk Bullet Time. Tunggu engage dia sebelum channel.",
    );
  if (divers.length)
    notes.push(
      names(divers) +
        " boleh lompat ke backline. " +
        (id === "Xayah"
          ? "Simpan Featherstorm untuk elak burst, lepas tu tarik E melalui diver."
          : id === "TwistedFate"
            ? "Pegang Gold Card sampai diver commit. Kalau kad dah terpakai, duduk dekat peel."
            : "Jaga jarak dengan frontline dan tunggu gap closer digunakan."),
    );
  if (tanks.length >= 2)
    notes.push(
      names(tanks) +
        " boleh tahan ruang lama. " +
        (id === "Jhin"
          ? "Reload bagi tank masa untuk rapat. Ambil penetration kalau armor naik dan cari follow-up W."
          : id === "TwistedFate"
            ? "Guna kad untuk peel carry yang ada DPS. Kalau MR naik, timbang Void Staff."
            : "Cari damage berulang dan penetration bila resistance mula naik."),
    );
  if (id === "Jhin" && foes.length >= 2 && !tanks.length)
    notes.push(
      "Frontline tebal belum nampak. Cari trade peluru keempat bila target dah hilang HP.",
    );
  const bruisers = foes.filter(
    (x) => champs[x]?.tags.includes("Fighter") && has(x, "front"),
  );
  if (bruisers.length)
    notes.push(
      names(bruisers) +
        " boleh paksa trade dekat dan lama. Jaga jarak lepas rotation pertama kalau kau belum boleh habiskan target.",
    );
  if (poke.length)
    notes.push(
      names(poke) +
        " boleh poke sebelum objektif. " +
        (id === "Viktor"
          ? "Guna E untuk clear dari tepi dan masuk sungai awal dengan vision."
          : "Jangan berkumpul di choke sempit masa belum ada vision."),
    );
  for (const [trait, msg] of [
    [
      "hook",
      "boleh tarik kau keluar posisi. Guna minion sebagai cover bila hook masih ada.",
    ],
    [
      "healing",
      "boleh pulihkan HP. Kalau heal susahkan team tamatkan fight, timbang Grievous Wounds.",
    ],
    ["stopDash", "boleh ganggu dash. Periksa zon CC sebelum masuk."],
    [
      "shield",
      "boleh lindung target burst. Tunggu shield susut kalau selamat.",
    ],
    ["split", "boleh tekan side lane. Urus wave sebelum contest objektif."],
    ["catch", "boleh kunci satu target. Elak face-check masa masuk sungai."],
    [
      "dps",
      "boleh menang trade panjang. Keluar lepas rotation kalau cooldown kau belum ready.",
    ],
  ] as const) {
    const xs = foes.filter((x) => has(x, trait));
    if (xs.length) notes.push(names(xs) + " " + msg);
  }
  if (!notes.length)
    notes.push(
      foes.length
        ? "Belum nampak interaksi khusus. Tengok range lane dan cara kedua-dua team buka fight."
        : "Tambah champion musuh untuk semak ancaman matchup.",
    );
  return notes;
}
export const pickWeights = {
  counter: 30,
  ally: 25,
  mastery: 25,
  meta: 10,
  style: 10,
};
export const pickTiers = ["Sangat sesuai", "Sesuai", "Kurang sesuai"] as const;
type PickTier = (typeof pickTiers)[number];

export type PickScope = "pool" | "autofill";

export function advise(p: Profile, champs: Record<string, Champion>, scope: PickScope = "pool") {
  const mine = roles.indexOf(p.role);
  const known = (id: string | null): id is string => !!id && !!champs[id];
  const allies = p.picks.slice(0, 5).filter((id, i): id is string => i !== mine && known(id));
  const foes = p.picks.slice(5).filter(known);
  const opponents = (p.role === "ADC" || p.role === "Support"
    ? p.picks.slice(8, 10) : [p.picks[mine + 5]]).filter(known);
  const rolePool = p.pool.filter(entry => entry.role === p.role);
  const candidates = scope === "pool" ? rolePool.map(entry => entry.id) : [...lanes[p.role]];
  const taken = new Set([...p.picks, ...p.bans]);
  const named = (ids: string[]) => ids.slice(0, 2).map(id => champs[id].name).join(" dan ");
  const tagged = (ids: string[], trait: Trait) => ids.filter(id => has(id, trait));
  const divers = tagged(foes, "dive"), tanks = tagged(foes, "front"), poke = tagged(foes, "poke");
  const setup = tagged(allies, "aoeCC"), followUp = tagged(allies, "aoe");
  const carries = tagged(allies, "dps");
  const laneBurst = tagged(opponents, "burst"), lanePoke = tagged(opponents, "poke");
  const location = p.role === "Jungle" ? "bila bertembung di jungle" : "di lane";

  const starter = autofillStarters[p.role];
  const opening = p.picks.every(id => !id) ? blindPicks[p.role] : [];
  const needsBackup = opening.length > 0 && opening.filter(pick => !taken.has(pick.id)).length < 3;
  return candidates.filter(id => champs[id] && !taken.has(id)).map(id => {
    const notes: string[] = [];
    const blindRank = opening.findIndex(pick => pick.id === id);
    const blind = opening[blindRank];
    if (blind) notes.push(blind.why, blind.risk);
    if (!blind && needsBackup) {
      if (has(id, "safe")) notes.push("Boleh selamatkan diri kalau lawan terus masuk.");
      if (has(id, "wave")) notes.push("Boleh clear wave bila susah nak trade.");
      if (has(id, "poke")) notes.push("Boleh tekan lawan dari jauh sebelum fight.");
      if (has(id, "peel")) notes.push("Boleh jaga carry kalau lane tak menjadi.");
      if (has(id, "front")) notes.push("Boleh tahan ruang di depan untuk kawan.");
      if (has(id, "engage")) notes.push("Masih boleh buka fight walaupun kurang gold.");
      if (has(id, "healing")) notes.push("Ada cara untuk pulihkan HP bila kena tekan.");
      if (has(id, "catch")) notes.push("Masih boleh kunci satu target bila tertinggal gold.");
    }
    const backupFit = needsBackup && notes.length >= 2 ? Math.min(23, 18 + notes.length) : 0;
    let counter = 0, synergy = 0;
    if (divers.length) {
      if (has(id, "peel")) {
        counter += 0.7;
        notes.push(`Boleh peel ${carries.length ? named(carries) : "backline kau"} bila ${named(divers)} masuk.`);
      } else if (has(id, "safe")) {
        counter += 0.5;
        notes.push(`Ada cara untuk selamatkan diri bila ${named(divers)} dive.`);
      } else if (divers.length >= 2 && allies.length === 4 &&
          !allies.some(x => has(x, "peel") || has(x, "front")) &&
          champs[id].stats.attackrange >= 400 && (has(id, "dps") || has(id, "poke") || has(id, "wave"))) {
        counter -= 0.5;
        notes.push(`Susah nak cari ruang untuk hit bila ${named(divers)} dive. Team kau kurang frontline dan peel.`);
      }
    }
    if (tanks.length >= 2) {
      if (has(id, "tankkill") || has(id, "dps")) {
        counter += has(id, "tankkill") ? 0.8 : 0.45;
        notes.push(`Boleh terus tekan frontline ${named(tanks)} dalam fight panjang.`);
      } else if (id === "Jhin") {
        counter -= 0.4;
        notes.push(`Masa kau reload, ${named(tanks)} boleh jalan ke depan.`);
      }
    }
    if (poke.length && has(id, "engage")) {
      counter += 0.4;
      notes.push(`Boleh paksa fight sebelum ${named(poke)} sempat poke berulang kali.`);
    }
    if (laneBurst.length && (has(id, "safe") || has(id, "front"))) {
      counter += 0.3;
      notes.push(`Ada alat untuk hadap burst ${named(laneBurst)} ${location}.`);
    } else if (lanePoke.length && (has(id, "healing") || has(id, "poke"))) {
      counter += 0.3;
      notes.push(has(id, "poke") ? `Boleh balas poke ${named(lanePoke)} dari jauh ${location}.`
        : `Boleh pulihkan HP lepas kena poke ${named(lanePoke)} ${location}.`);
    }
    if (allies.length && has(id, "front") && !count(allies, "front")) {
      synergy += 0.6;
      notes.push(`Boleh berdiri di depan ${named(allies)}. Pick team setakat ni belum ada frontline.`);
    }
    if (setup.length && has(id, "aoe")) {
      synergy += 0.65;
      notes.push(`CC kawasan ${named(setup)} boleh tahan musuh dalam AoE kau.`);
    } else if (followUp.length && has(id, "aoeCC")) {
      synergy += 0.65;
      notes.push(`CC kau boleh kunci beberapa target untuk AoE ${named(followUp)}.`);
    }
    const damageType = damage(id);
    if (allies.length >= 2 && (damageType === "Magic" || damageType === "Physical") &&
        (has(id, "dps") || has(id, "burst") || has(id, "poke")) &&
        allies.every(ally => damage(ally) === (damageType === "Magic" ? "Physical" : "Magic"))) {
      synergy += 0.45;
      notes.push(`Kau tambah ${damageType.toLowerCase()} damage supaya lawan susah nak stack satu jenis resist lawan team kau.`);
    }
    const familiar = rolePool.find(entry => entry.id === id);
    const other = familiar ? undefined : p.pool.filter(entry => entry.id === id)
      .sort((a, b) => mastery.indexOf(b.mastery) - mastery.indexOf(a.mastery))[0];
    const experience = familiar ?? other;
    const comfort = experience ? mastery.indexOf(experience.mastery) / 2 * (familiar ? 1 : 0.5) : 0;
    const preferences = p.priorities[id] ?? [];
    const fits: Record<Priority, boolean> = {
      Damage: has(id, "burst") || has(id, "dps"),
      "Movement Speed": has(id, "roam") || has(id, "safe") || id === "Jhin",
      Health: has(id, "front") || id === "TwistedFate",
      "Armor & Magic Resistance": has(id, "front"),
      "Ability Haste": has(id, "catch") || has(id, "wave"),
      "Attack Speed": has(id, "dps"),
      Sustain: has(id, "healing"),
      Penetration: has(id, "burst") || has(id, "dps"),
    };
    const matched = preferences.filter(pref => fits[pref]);
    const style = preferences.length ? matched.length / preferences.length : 0;
    if (matched.length) notes.push("Sesuai dengan playstyle kau · " + matched.join(", ") + ".");
    if (!blind && scope === "autofill" && id === starter.id) notes.push(starter.plan);
    if (!notes.length) notes.push("Boleh main " + p.role + ". Setakat ni belum nampak combo atau matchup yang menonjol untuk pick ni.");
    const draftFit = blind ? 24 + opening.length - blindRank
      : backupFit || pickWeights.counter * Math.min(1, counter) + pickWeights.ally * Math.min(1, synergy);
    const score = draftFit + pickWeights.mastery * comfort + pickWeights.style * style;
    let tier: PickTier = "Sesuai";
    if (draftFit < 0) tier = "Kurang sesuai";
    else if (draftFit >= 20) tier = "Sangat sesuai";
    return { id, score, draftFit, tier, notes, mastery: experience ? experience.mastery + " · " + experience.role : "Luar pool kau" };
  }).sort((a, b) => b.draftFit - a.draftFit || b.score - a.score || (scope === "autofill" ? Number(b.id === starter.id) - Number(a.id === starter.id) : 0)
    || champs[a.id].name.localeCompare(champs[b.id].name));
}
