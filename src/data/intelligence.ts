import type { Champion, Role } from "./types.ts";
// Editable qualitative scouting notes, reviewed against 16.23.1 kits.
// Membership indicates a meaningful contribution, never an observed win rate.
const group = (ids: string) => new Set(ids.split(" "));
export const lanes: Record<Role, Set<string>> = {
  Top: group(
    "Aatrox Akali Ambessa Aurora Camille Chogath Darius DrMundo Fiora Gangplank Garen Gnar Gragas Gwen Heimerdinger Illaoi Irelia Jax Jayce Kayle Kennen Kled KSante Malphite Mordekaiser Nasus Olaf Ornn Pantheon Poppy Quinn Renekton Riven Rumble Ryze Sett Shen Singed Sion TahmKench Teemo Trundle Tryndamere Urgot Vayne Vladimir Volibear Warwick MonkeyKing Yasuo Yone Yorick Zaahen",
  ),
  Jungle: group(
    "Maokai Amumu Belveth Briar Diana Ekko Elise Evelynn Fiddlesticks Graves Gwen Hecarim Ivern JarvanIV Jax Karthus Kayn Khazix Kindred LeeSin Lillia MasterYi Naafiri Nidalee Nocturne Nunu Olaf Poppy Rammus RekSai Rengar Sejuani Shaco Shyvana Skarner Taliyah Talon Trundle Udyr Vi Viego Volibear Warwick MonkeyKing XinZhao Zac Zyra",
  ),
  Mid: group(
    "Locke Ahri Akali Akshan Anivia Annie AurelionSol Aurora Azir Brand Cassiopeia Corki Diana Ekko Fizz Galio Hwei Irelia Jayce Kassadin Katarina Leblanc Lissandra Lux Malzahar Mel Naafiri Neeko Orianna Pantheon Qiyana Ryze Swain Sylas Syndra Taliyah Talon Tristana TwistedFate Veigar Velkoz Vex Viktor Vladimir Xerath Yasuo Yone Zed Ziggs Zoe",
  ),
  ADC: group(
    "Aphelios Ashe Caitlyn Corki Draven Ezreal Jhin Jinx Kaisa Kalista KogMaw Lucian MissFortune Nilah Samira Senna Sivir Smolder Tristana Twitch Varus Vayne Xayah Yunara Zeri Ziggs",
  ),
  Support: group(
    "Alistar Ashe Bard Blitzcrank Brand Braum Fiddlesticks Galio Heimerdinger Hwei Ivern Janna Karma Leona Lulu Lux Maokai Mel Milio Morgana Nami Nautilus Neeko Pantheon Poppy Pyke Rakan Rell Renata Senna Seraphine Sett Shaco Sona Soraka Swain TahmKench Taric Thresh Velkoz Xerath Yuumi Zilean Zyra",
  ),
};
// Role-appropriate first picks when no draft or personal signal separates candidates.
export const autofillStarters: Record<Role, { id: string; plan: string }> = {
  Top: { id: "Garen", plan: "Guna Q untuk rapat, E untuk trade dan passive untuk pulih antara trade." },
  Jungle: { id: "Amumu", plan: "Cari sudut Q bila laner kau boleh ikut. Simpan R untuk kunci beberapa musuh sekali." },
  Mid: { id: "Annie", plan: "Sediakan stun passive sebelum trade atau sebelum jungle kau sampai untuk gank." },
  ADC: { id: "MissFortune", plan: "Cari sudut Q melalui minion. Dalam teamfight, tunggu CC kawan sebelum buka Bullet Time." },
  Support: { id: "Leona", plan: "Tunggu ADC kau cukup dekat untuk ikut sebelum masuk dengan E dan sambung stun Q." },
};
export const cohorts = {
  front: group(
    "Aatrox Alistar Amumu Braum Chogath Darius DrMundo Galio Garen Gnar Illaoi JarvanIV KSante Leona Malphite Maokai Mordekaiser Nautilus Nunu Ornn Poppy Rammus Rell Sejuani Sett Shen Sion Skarner TahmKench Taric Trundle Udyr Volibear Warwick Zac",
  ),
  engage: group(
    "Alistar Amumu Annie Diana Fiddlesticks Galio Gnar Gragas Hecarim JarvanIV Kennen Leona Lissandra Malphite Maokai Nautilus Neeko Nocturne Ornn Rakan Rell Sejuani Skarner Vi MonkeyKing Zac",
  ),
  peel: group(
    "Alistar Anivia Braum Galio Gragas Ivern Janna Karma Lulu Maokai Milio Morgana Nami Poppy Renata Seraphine Shen Sona Soraka TahmKench Taric Thresh Zilean",
  ),
  dive: group(
    "Locke Akali Ambessa Briar Camille Diana Ekko Elise Evelynn Fizz Hecarim Irelia JarvanIV Kassadin Katarina Kayn Khazix Leblanc LeeSin Malphite Naafiri Nocturne Qiyana Rengar Talon Vi MonkeyKing XinZhao Zac Zed",
  ),
  aoe: group(
    "Amumu Annie AurelionSol Azir Brand Diana Fiddlesticks Galio Gnar Hwei Kennen Malphite MissFortune Neeko Orianna Rell Rumble Samira Seraphine Sona Swain Viktor MonkeyKing Ziggs Zyra",
  ),
  aoeCC: group(
    "Alistar Amumu Gnar Kennen Malphite Neeko Orianna Rell Rakan Sejuani Seraphine Sona MonkeyKing Zac",
  ),
  poke: group(
    "Caitlyn Ezreal Hwei Jayce Karma Lux Mel Nidalee Varus Velkoz Xerath Ziggs Zoe",
  ),
  catch: group(
    "Ahri Ashe Blitzcrank Elise Jhin Leona Lissandra Lux Malzahar Maokai Morgana Nautilus Neeko Pyke Thresh TwistedFate Varus Vi Zoe",
  ),
  split: group(
    "Camille Fiora Gwen Jax Nasus Shen Trundle Tryndamere TwistedFate Yorick",
  ),
  tankkill: group(
    "Brand Cassiopeia Fiora Gwen Kayle KogMaw Lillia MasterYi Mordekaiser Trundle Varus Vayne",
  ),
  dps: group(
    "Aphelios Ashe Azir Belveth Cassiopeia Draven Fiora Gwen Jax Jinx Kaisa Kalista Kayle Kindred KogMaw Lucian MasterYi Nilah Ryze Sivir Tristana Tryndamere Twitch Varus Vayne Xayah Yasuo Yone Yunara Zeri",
  ),
  burst: group(
    "Locke Ahri Akali Annie Diana Ekko Evelynn Fizz Jhin Katarina Khazix Leblanc Lux Naafiri Qiyana Rengar Syndra Talon Veigar Vex Zed Zoe",
  ),
  early: group(
    "Caitlyn Darius Draven Elise Jayce Kalista Karma LeeSin Lucian Olaf Pantheon Renekton Sett Talon XinZhao",
  ),
  late: group(
    "Anivia Aphelios AurelionSol Azir Cassiopeia Jax Jinx Kassadin Kayle Kindred KogMaw Nasus Ryze Smolder Twitch Vayne Veigar Viktor Vladimir Xayah Zeri",
  ),
  wave: group(
    "Anivia AurelionSol Azir Brand Hwei Lux Malzahar MissFortune Orianna Ryze Seraphine Sivir Syndra TwistedFate Viktor Xayah Xerath Ziggs",
  ),
  roam: group(
    "Ahri AurelionSol Bard Galio Nocturne Pantheon Pyke Quinn Shen Taliyah Talon TwistedFate",
  ),
  healing: group(
    "Aatrox Briar DrMundo Illaoi Kayn Nami Olaf Samira Sona Soraka Swain Sylas Vladimir Warwick Yuumi",
  ),
  shield: group(
    "Ivern Janna Karma Lulu Milio Morgana Orianna Seraphine Shen Sona TahmKench",
  ),
  hook: group("Blitzcrank Nautilus Pyke Thresh"),
  stopDash: group("Poppy Taliyah Vex Cassiopeia Singed"),
  safe: group(
    "Ekko Ezreal Fizz Kalista Kayle Kindred Sivir Tristana Xayah Zed",
  ),
  trueDamage: group(
    "Camille Chogath Darius Fiora Garen Gwen Sett Vayne Velkoz",
  ),
  magic: group(
    "Locke Alistar Blitzcrank Leona Renata Ahri Akali Amumu Anivia Annie AurelionSol Aurora Azir Brand Cassiopeia Chogath Diana Ekko Elise Evelynn Fiddlesticks Fizz Galio Gragas Gwen Heimerdinger Hwei Ivern Janna Karma Karthus Kassadin Katarina Kennen Leblanc Lillia Lissandra Lulu Lux Malphite Malzahar Maokai Mel Milio Mordekaiser Morgana Nami Nautilus Neeko Nidalee Nunu Orianna Rakan Rammus Rell Rumble Ryze Sejuani Seraphine Shaco Singed Sona Soraka Swain Sylas Syndra Taliyah Teemo TwistedFate Veigar Velkoz Vex Viktor Vladimir Xerath Yuumi Zac Ziggs Zilean Zoe Zyra",
  ),
  mixed: group(
    "Braum Taric Thresh Bard Corki Jax Kaisa Kayle KogMaw Shyvana Skarner TahmKench Udyr Varus Volibear Warwick Yone",
  ),
  physical: group(
    "Aatrox Akshan Ambessa Aphelios Ashe Belveth Briar Caitlyn Camille Darius Draven DrMundo Ezreal Fiora Gangplank Garen Gnar Graves Hecarim Illaoi Irelia JarvanIV Jayce Jhin Jinx Kalista Kayn Khazix Kindred Kled KSante LeeSin Lucian MasterYi MissFortune MonkeyKing Naafiri Nasus Nilah Nocturne Olaf Ornn Pantheon Poppy Pyke Qiyana Quinn RekSai Renekton Rengar Riven Samira Senna Sett Shen Sion Sivir Smolder Talon Tristana Trundle Tryndamere Twitch Urgot Vayne Vi Viego Xayah XinZhao Yasuo Yorick Yunara Zaahen Zed Zeri",
  ),
};
export type Trait = keyof typeof cohorts;
export const has = (id: string, t: Trait) => cohorts[t].has(id);
// Named effects only. A catch or engage tag alone says nothing about tenacity.
export const reducibleControl: Record<string, string> = {
  Leona: "stun Q/R dan root E", Viego: "stun W", Lissandra: "root W dan stun R",
  Amumu: "stun Q/R", Morgana: "root Q dan stun R", Lux: "root Q",
  TwistedFate: "stun Gold Card", Ahri: "charm E", Renekton: "stun W",
  Ashe: "stun R", Jhin: "root W", Veigar: "stun E", Varus: "root R",
  Sejuani: "stun E/R", Pantheon: "stun W", Renata: "root Q",
};
export const hpScalingFront = group("Chogath DrMundo Sion Zac Skarner TahmKench");
export const attackThreat = (id: string) =>
  (has(id, "dps") && (has(id, "physical") || has(id, "mixed"))) ||
  ["Viego", "Caitlyn", "Graves", "Sivir"].includes(id);
export const damage = (id: string) =>
  has(id, "mixed")
    ? "Campuran"
    : has(id, "magic")
      ? "Magic"
      : has(id, "physical")
        ? "Physical"
        : "Belum pasti";
export const aliases: Record<string, string> = {
  tf: "TwistedFate",
  mf: "MissFortune",
  noc: "Nocturne",
  morde: "Mordekaiser",
  blitz: "Blitzcrank",
  gp: "Gangplank",
  kata: "Katarina",
  xin: "XinZhao",
  lb: "Leblanc",
  wukong: "MonkeyKing",
};
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function search(champs: Champion[], q: string, role: Role | "Semua") {
  const term = clean(q);
  return champs
    .filter(
      (c) =>
        (role === "Semua" || lanes[role].has(c.id)) &&
        (!term ||
          clean(c.name).includes(term) ||
          clean(c.id).includes(term) ||
          aliases[term] === c.id),
    )
    .sort(
      (a, b) =>
        Number(b.id === aliases[term]) - Number(a.id === aliases[term]) ||
        a.name.localeCompare(b.name),
    );
}
export const deep: Record<
  string,
  {
    kit: string;
    lane: string;
    fight: string;
    limit: string;
    spell: number;
    directions: string;
  }
> = {
  TwistedFate: {
    kit: "Loaded Dice tambah gold bila last-hit. Blue Card pulihkan mana, Red Card slow satu kawasan, Gold Card tahan satu target. Stacked Deck bagi damage tambahan setiap serangan keempat.",
    lane: "Simpan Gold Card kalau assassin masih ada gap closer. Tolak wave dengan Red Card dan Q sebelum cari roam dengan Destiny.",
    fight:
      "Buka vision dengan Destiny. Cari stun dari tepi fight dan gerak semula sementara W cooldown.",
    limit:
      "Kalau kau keluar dari cover untuk guna kad, range pendek boleh makan diri.",
    spell: 1,
    directions:
      "AP kuatkan Q dan kad. Rapid Firecannon bagi jarak untuk satu Energized Attack tapi kurang AP untuk clear wave.",
  },
  Sett: {
    kit: "Sett selang-seli tumbukan kiri dan kanan. Passive bantu regen bila HP rendah. Q tekan target tebal ikut HP musuh. Damage yang kau terima isi Grit untuk W. Tengah W bagi true damage, tepi bagi physical.",
    lane: "Kalau lawan ranged, guna semak dan last-hit dekat turret. E boleh stun bila ada musuh di dua belah.",
    fight:
      "Cari sudut R untuk bawa frontline lawan ke arah backline. Bonus HP target yang dibaling menyumbang pada damage R.",
    limit:
      "HP tambah had Grit. Kau masih perlu terima damage dan kena aim W sebelum Grit susut.",
    spell: 1,
    directions:
      "HP dan AD sokong W. Kalau susah rapat, slow dan movement speed boleh beri lebih banyak masa untuk tumbuk.",
  },
  Viktor: {
    kit: "Q bagi shield dan empowered attack. Upgrade Q bantu reposition. W kawal ruang, E upgrade tambah letupan susulan. Kumpul Hex Fragments untuk evolve skill.",
    lane: "Kalau kena outrange, potong wave dengan E dari sisi. Jangan jalan masuk range poke semata-mata nak sambung auto Q.",
    fight:
      "Letak W di laluan masuk sebelum objektif. Gerakkan R ikut target dan guna E bila musuh berkumpul.",
    limit: "Letupan kedua E perlukan upgrade dan target kekal di laluan laser.",
    spell: 0,
    directions:
      "Lich Bane perlukan jarak auto selepas Q. Kalau lawan main jauh, pilih AP untuk E atau haste untuk banyak rotation.",
  },
  Jhin: {
    kit: "Whisper ada empat peluru dan reload 2.5 saat. Attack Speed dan crit menyumbang pada AD passive. Crit bagi movement speed sekejap. Peluru keempat crit dan tambah damage ikut missing HP target.",
    lane: "Simpan peluru keempat untuk trade. Susun minion rendah HP untuk naikkan damage bounce Q.",
    fight:
      "Follow up CC kawan dengan W. Masa reload, tukar posisi. Curtain Call paling berbaloi bila target dah hilang HP.",
    limit:
      "Attack Speed item tak pendekkan reload. Tank boleh ambil ruang masa kau isi peluru.",
    spell: 1,
    directions:
      "Crit dan AD bantu pukulan besar. Penetration penting kalau armor naik. Range Energized boleh mudahkan satu trade.",
  },
  MissFortune: {
    kit: "Love Tap beri bonus bila tukar target. Q boleh melantun dari minion. W tambah Attack Speed dan Strut bantu gerak. E slow untuk buka sudut Bullet Time.",
    lane: "Cari bounce Q dari minion yang hampir mati. Tukar target bila selamat untuk aktifkan Love Tap.",
    fight:
      "Tunggu CC kawasan daripada kawan sebelum channel R. Simpan jarak dari diver yang boleh putuskan channel.",
    limit: "Damage R jatuh kalau musuh keluar awal atau channel terputus.",
    spell: 0,
    directions:
      "Crit bantu auto dan wave R yang crit. Lethality lebih terasa pada sasaran armor rendah. Attack Speed W bantu bila R cooldown.",
  },
  Xayah: {
    kit: "Lepas cast, auto letak feather di belakang target. Q lepaskan dua feather. W lajukankan attack dan bantu bergerak bila serang champion. Tarik sekurang-kurangnya tiga feather melalui target untuk root dengan E.",
    lane: "Susun feather melintang laluan lawan. Kalau semua feather jauh di sisi, E susah kena walaupun stat damage tinggi.",
    fight:
      "Simpan R untuk elak engage. Gerak ke sudut yang tarik feather R dan Q merentasi diver bila kau tekan E.",
    limit: "Kiraan feather perlukan laluan balik kena target yang sama.",
    spell: 2,
    directions:
      "Crit kuatkan E. Attack Speed beri peluang letak lebih banyak feather kalau kau ada masa untuk auto.",
  },
};
