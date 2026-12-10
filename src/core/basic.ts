import { damage, has, lanes } from "../data/intelligence.ts";
import { roles, VERIFIED } from "../data/types.ts";
import type { Dataset, Role } from "../data/types.ts";
import { available } from "./build.ts";
import { count } from "./draft.ts";
// Conservative starter and keystone options only for reviewed play patterns.
const poke = new Set(["Xerath", "Lux", "Ziggs", "Velkoz"]);
const marks = new Set(["Jinx", "Twitch", "Ashe", "KogMaw"]);
const tanks = new Set(["Leona", "Nautilus", "Rell"]);
type BasicDuty = { duty: string; why: string; pivot: string; item?: string };
// Situational purchases are independent of the starter and never imply a full build.
export function basicDuty(d: Dataset, id: string, role: Role, friends: string[], foes: string[]): BasicDuty {
  const name = (ids: string[]) => ids.slice(0, 2).map(x => d.champions[x]?.name ?? x).join(" dan ");
  const divers = foes.filter(x => has(x, "dive") || has(x, "engage"));
  const cover = friends.filter(x => has(x, "front") || has(x, "peel"));
  const carries = friends.filter(x => has(x, "dps") || has(x, "poke"));
  const front = foes.filter(x => has(x, "front"));
  const setup = friends.filter(x => has(x, "engage") || has(x, "catch"));
  const alone = friends.length === 4 && !friends.some(x => has(x, "front"));
  const canRecommend = (key: string) => d.version === VERIFIED && available(d.items[key], id);
  if (role === "Support" && tanks.has(id) && divers.length && carries.length) {
    const areaThreats = divers.filter(x => has(x, "aoeCC") || has(x, "aoe"));
    if (areaThreats.length && canRecommend("3190")) return { duty: "Lindungi team masa engage",
      why: `${name(areaThreats)} boleh kena beberapa orang sekali. Shield kawasan melindungi kawan yang rapat masa engage sampai.`,
      item: "3190", pivot: "Kalau musuh fokus satu carry dan kau boleh kekal dekat dia, timbang perlindungan satu sasaran." };
    if (!areaThreats.length && canRecommend("3109")) return { duty: "Peel untuk carry", why: `Bila ${name(divers)} masuk, kekal dekat ${name(carries)}. Ikat carry yang paling kerap difokus supaya kau boleh tanggung sebahagian damage dia.`,
      item: "3109", pivot: "Kalau damage mula kena beberapa kawan sekali, timbang shield kawasan." };
  }
  if (["Ashe", "Jinx", "Twitch"].includes(id) && role === "ADC" && front.length >= 2 && canRecommend("3036"))
    return { duty: "Tekan frontline dari belakang", why: `Kau boleh terus auto ${name(front)} semasa team jaga ruang. Kalau mereka bina armor, penetration bantu physical damage kau lepas pertahanan tu.`,
      item: "3036", pivot: "Kalau kau terpaksa undur sebelum sempat auto, dahulukan gerakan atau perlindungan." };
  if (poke.has(id) && role === "Mid" && front.length && (front.length >= 2 || cover.length) && canRecommend("6653"))
    return { duty: "Tekan frontline dari jauh", why: `Spell berulang pada ${name(front)} boleh kekalkan burn ikut HP maksimum mereka.`,
      item: "6653", pivot: "Kalau sasaran utama jadi carry nipis yang hanya terdedah sekejap, timbang burst untuk satu rotation." };
  if (has(id, "peel") && carries.length && divers.length)
    return { duty: "Lindungi carry", why: `Simpan alat peel untuk ${name(divers)} bila mereka cuba rapat dengan ${name(carries)}. Haste membantu kalau fight cukup panjang untuk guna spell perlindungan sekali lagi.`,
      pivot: "Kalau carry dah selamat, guna CC untuk tangkap lawan yang tersalah posisi." };
  if (has(id, "front") && alone)
    return { duty: "Pegang frontline", why: `Empat pick kawan dah diketahui. ${name(carries.length ? carries : friends)} perlukan kau untuk tahan ruang. Utamakan HP dan pertahanan ikut damage yang sampai dulu supaya kau sempat balas.`,
      pivot: "Kalau lawan boleh lepasi kau untuk dive, kekal dekat carry dan simpan CC." };
  if (has(id, "dps") && (cover.length || front.length))
    return { duty: "Bekalkan damage berterusan", why: (cover.length ? `${name(cover)} boleh buka ruang untuk kau. ` : "") +
      (front.length ? `Tekan ${name(front)} dari posisi selamat. ` : "") + "Utamakan stat yang menyokong sumber damage berulang dalam kit kau.",
      pivot: "Kalau kau kerap terpaksa berhenti menyerang, timbang gerakan atau pertahanan lebih awal." };
  if (has(id, "engage") && carries.length)
    return { duty: "Buka fight untuk kawan", why: `Masuk bila ${name(carries)} cukup dekat untuk susul. Pertahanan membantu kau kekal di depan selepas engage.`,
      pivot: "Kalau carry kena serang dulu, simpan pembuka fight untuk balas dive." };
  if ((has(id, "aoe") || has(id, "burst")) && setup.length)
    return { duty: "Susul tangkapan kawan", why: `Tunggu CC ${name(setup)} kena sebelum lepaskan damage. Kalau target boleh dikunci, bina damage untuk tempoh CC tu.`,
      pivot: "Kalau setup susah kena, pertimbangkan haste atau gerakan untuk peluang kedua." };
  if (has(id, "poke") && divers.length)
    return { duty: "Poke sebelum lawan masuk", why: `Tekan dari jauh sebelum ${name(divers)} sempat engage. Gerakan membantu kau kekalkan jarak untuk spell seterusnya.`,
      pivot: "Kalau diver masih simpan gap closer, tunggu dekat kawan sebelum mara." };
  if (has(id, "dive") && setup.length)
    return { duty: "Susul engage ke backline", why: `Tunggu ${name(setup)} tarik perhatian musuh sebelum masuk. Nilai damage yang boleh kau lepaskan semasa sasaran terkunci.`,
      pivot: "Kalau kau yang perlu masuk dulu, dahulukan ketahanan untuk serangan balas." };
  return { duty: "Tugas belum jelas", why: friends.length + foes.length < 9
    ? `Tambah pick kawan dan musuh untuk tentukan tugas ${d.champions[id].name} sebagai ${role}.`
    : "Ciri kit yang disemak belum cukup untuk pilih tugas khusus dalam draft ni.",
    pivot: "" };
}

export function basic(d: Dataset, id: string, role: Role, foes: string[]) {
  const c = d.champions[id],
    traits: string[] = [];
  if (has(id, "engage"))
    traits.push("Boleh mula fight bila kawan ada dekat untuk follow-up.");
  if (has(id, "catch"))
    traits.push(
      "Cari satu pick dekat laluan sempit sebelum team contest objektif.",
    );
  if (has(id, "poke"))
    traits.push("Gunakan range untuk kurangkan HP lawan sebelum fight mula.");
  if (has(id, "dps"))
    traits.push(
      "Perlukan masa untuk hit target berulang kali. Frontline kawan boleh buka ruang tu.",
    );
  if (has(id, "peel"))
    traits.push(
      "Simpan CC atau spell perlindungan untuk carry masa diver masuk.",
    );
  const weakness = has(id, "front")
    ? "Kalau kena kite, susah untuk kekal dekat carry lawan."
    : has(id, "poke")
      ? "Hilang kelebihan range kalau diver berjaya rapat."
      : has(id, "dps")
        ? "Damage jatuh bila kau terpaksa lama berhenti menyerang."
        : "Interaksi kelemahan khusus belum disemak.";
  const options = poke.has(id)
    ? {
        item: "1056",
        rune: "ArcaneComet",
        why: "Spell poke boleh panggil comet dari jauh. Cari sudut bila target sedang last-hit.",
      }
    : marks.has(id)
      ? {
          item: "1055",
          rune: "LethalTempo",
          why: "Auto berulang bina stack Attack Speed. Pilih kalau team boleh beri kau ruang untuk hit.",
        }
      : tanks.has(id)
        ? {
            item: "3865",
            rune: "Aftershock",
            why: "Immobilize target untuk dapat pertahanan sekejap masa engage.",
          }
        : null;
  const rightRole = poke.has(id)
    ? role === "Mid"
    : marks.has(id)
      ? role === "ADC"
      : role === "Support";
  const item =
    options &&
    rightRole &&
    d.version === VERIFIED &&
    available(d.items[options.item], id)
      ? d.items[options.item]
      : null;
  const rune = item
    ? d.runes
        .flatMap((t) => t.slots[0].runes)
        .find((r) => r.key === options!.rune)
    : null;
  return {
    roles: roles.filter((r) => lanes[r].has(id)).join(" / ") || "Belum disemak",
    damage: damage(id),
    traits,
    weakness,
    item,
    rune,
    why: options?.why,
    lane:
      count(foes, "dive") && !has(id, "safe")
        ? "Musuh ada dive. Simpan jarak dengan peel kawan bila gap closer masih ready."
        : c.stats.attackrange > 300
          ? "Gunakan range auto untuk trade bila lawan sibuk last-hit."
          : "Jaga wave dekat sisi kau kalau lawan boleh harass dari jauh.",
  };
}
