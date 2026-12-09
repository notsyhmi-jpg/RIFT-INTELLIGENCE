import { damage, deep, has } from "../data/intelligence.ts";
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
export function advise(p: Profile, champs: Record<string, Champion>) {
  const mine = roles.indexOf(p.role),
    friends = p.picks
      .slice(0, 5)
      .filter((x, i): x is string => !!x && i !== mine),
    foes = p.picks.slice(5).filter((x): x is string => !!x);
  const lane = p.picks[mine + 5];
  return p.pool
    .filter(
      (x) =>
        x.role === p.role &&
        champs[x.id] &&
        !p.bans.includes(x.id) &&
        !p.picks.includes(x.id),
    )
    .map((entry) => {
      const id = entry.id,
        notes: string[] = [];
      let counter = 45,
        synergy = 40;
      if (count(foes, "front") >= 2) {
        if (has(id, "tankkill") || has(id, "dps")) {
          counter += 30;
          notes.push("DPS berulang boleh tekan frontline tebal.");
        } else if (id === "Jhin") {
          counter -= 20;
          notes.push("Reload bagi tank lawan ruang untuk maju.");
        }
      }
      if (count(foes, "dive")) {
        if (has(id, "safe") || has(id, "peel")) {
          counter += 35;
          notes.push("Ada alat untuk selamat bila kena dive.");
        } else {
          counter -= 12;
          notes.push("Perlu cover kawan bila diver masuk.");
        }
      }
      if (lane && has(lane, "burst") && !has(id, "safe")) {
        counter -= 10;
        notes.push("Burst di lane buat trade panjang lebih berisiko.");
      }
      if (friends.length && !friends.some((x) => damage(x) === damage(id))) {
        synergy += 20;
        notes.push("Tambah jenis damage yang team belum ada.");
      }
      if (has(id, "aoe") && count(friends, "aoeCC")) {
        synergy += 35;
        notes.push("CC kawasan kawan boleh tahan musuh untuk AoE kau.");
      }
      if (has(id, "front") && !count(friends, "front")) {
        synergy += 15;
        notes.push("Boleh isi ruang frontline.");
      }
      const fav = p.priorities[id] ?? [],
        fits: Record<Priority, boolean> = {
          Damage: has(id, "burst") || has(id, "dps"),
          "Movement Speed": has(id, "roam") || has(id, "safe") || id === "Jhin",
          Health: has(id, "front") || id === "TwistedFate",
          "Armor & Magic Resistance": has(id, "front"),
          "Ability Haste": has(id, "catch") || has(id, "wave"),
          "Attack Speed": has(id, "dps"),
          Sustain: has(id, "healing"),
          Penetration: has(id, "burst") || has(id, "dps"),
        };
      const w = pickWeights;
      const den =
        w.mastery +
        (foes.length ? w.counter : 0) +
        (friends.length ? w.ally : 0) +
        (fav.length ? w.style : 0);
      const score =
        (w.mastery * [25, 70, 100][mastery.indexOf(entry.mastery)] +
          (foes.length ? w.counter * counter : 0) +
          (friends.length ? w.ally * synergy : 0) +
          (fav.length
            ? (w.style * 100 * fav.filter((s) => fits[s]).length) / fav.length
            : 0)) /
        den;
      return {
        ...entry,
        score,
        notes: [
          ...notes,
          "Mastery kau: " + entry.mastery + ".",
          deep[id]?.limit ?? "Semak lane sebelum lock pick.",
        ],
      };
    })
    .sort((a, b) => b.score - a.score);
}
