// Audited Summoner's Rift shop IDs. Plans are ordered decisions, never popularity data.
export type Choice = { id: string; why: string };
const item = (id: number, why: string): Choice => ({ id: String(id), why });
const roa = item(
  6657,
  "Beli awal kalau lane bagi masa untuk kumpul stack. HP bantu kau tahan trade dan mana bagi lebih banyak rotation.",
);
const lich = item(
  3100,
  "Selit auto selepas cast untuk guna Spellblade. Kalau susah masuk range auto, sebahagian nilai item hilang.",
);
const cosmic = item(
  4629,
  "HP bagi ruang untuk selamat lepas trade. Haste pendekkan sela skill dan Spelldance bantu kau kite lepas kena magic damage.",
);
const storm = item(
  4646,
  "Flat magic penetration tekan target MR rendah. Burst passive perlukan damage yang cukup dalam masa singkat.",
);
const zhonya = item(
  3157,
  "Stasis boleh beli masa lepas diver commit. Armor membantu lawan physical burst, tapi kau berhenti bergerak masa aktif.",
);
const banshee = item(
  3102,
  "Spell shield boleh serap pembuka engage. Poke ringan boleh pecahkan shield sebelum fight besar.",
);
const voidStaff = item(
  3135,
  "Kalau lawan stack MR, percentage penetration naikkan damage spell yang lepas resistance.",
);
const crypt = item(
  3137,
  "Tukar sebahagian penetration maksimum untuk haste dan utility lepas takedown.",
);
const hat = item(
  3089,
  "Lebih banyak AP sedia ada, lebih besar nilai passive. Harga tinggi boleh lambatkan spike kalau recall tak cukup gold.",
);
const shadow = item(
  4645,
  "AP dan flat penetration bantu burst. Kesan Cinderbloom perlukan target di bawah ambang HP.",
);
const morello = item(
  3165,
  "Magic damage boleh apply Grievous Wounds bila healing lawan susahkan team habiskan target.",
);
const luden = item(
  6655,
  "Mana dan proc spell bantu trade dari jauh. Sesuai bila tak selamat nak jalan dekat untuk auto.",
);
const liandry = item(
  6653,
  "Burn selepas ability kena beri tekanan pada frontline yang lama dalam fight.",
);
const rfc = item(
  3094,
  "Satu Energized Attack dapat range tambahan. Lepas guna proc, jarak serangan kembali biasa.",
);
const ie = item(
  3031,
  "AD dan crit damage naikkan pukulan crit. Nilai bertambah bila crit chance daripada item lain dah ada.",
);
const ldr = item(
  3036,
  "Bila frontline stack armor, percentage penetration bantu setiap hit physical. Giant Slayer bergantung pada bonus HP lawan.",
);
const mortal = item(
  3033,
  "Physical damage apply Grievous Wounds. Kau ambil anti-heal dan penetration dalam satu slot.",
);
const collector = item(
  6676,
  "AD, crit dan lethality sesuai untuk trade pendek pada target armor rendah. Nilai lethality susut bila armor lawan naik.",
);
const ghost = item(
  3142,
  "Lethality untuk target yang lembik. Mobility item bantu cari sudut sebelum fight.",
);
const pd = item(
  3046,
  "Movement Speed dan Attack Speed bantu kite. Untuk Jhin, Attack Speed masuk conversion Whisper.",
);
const blood = item(
  3072,
  "Life Steal bantu pulih melalui auto antara trade. Perlu masa untuk terus menyerang.",
);
const ga = item(
  3026,
  "Armor dan revive beri peluang kedua bila diver fokus kau. Team masih perlu boleh cover tempat revive.",
);
const maw = item(
  3156,
  "Magic resistance dan shield Lifeline bagi ruang lawan magic burst.",
);
const er = item(
  3508,
  "Cast diikuti auto guna Spellblade dan bantu mana. Crit sokong Bladecaller bila feather kena.",
);
const navori = item(
  6675,
  "Auto berulang bantu akses skill semula. Kalau zon lawan halang kau auto, nilai passive jatuh.",
);
const stride = item(
  6631,
  "Slow aktif bagi Sett masa untuk susun E dan pukulan Q. HP besarkan had Grit.",
);
const cleaver = item(
  3071,
  "Physical hit berulang boleh kurangkan armor untuk kawan sekali. Kena kekal dekat untuk bina stack.",
);
const hull = item(
  3748,
  "HP tambah had Grit dan Titanic bagi tekanan auto serta wave.",
);
const bork = item(
  3153,
  "Dua pukulan Q Sett boleh guna on-hit. Current HP damage paling terasa masa target masih sihat.",
);
const thorn = item(
  3075,
  "Armor untuk tahan auto. Anti-heal berduri perlukan lawan serang kau.",
);
const sterak = item(
  3053,
  "HP tambah had Grit. Shield Lifeline bagi masa untuk balas dengan W bila HP kau jatuh rendah.",
);
const visage = item(
  3065,
  "MR serta penguatan shield bantu bila Sett perlu lepaskan W dalam magic burst.",
);
export const deadMansPlate = item(
  3742,
  "Armor dan gerakan bantu cari sudut masuk. Damage W masih bergantung pada Grit yang kau simpan.",
);
export const bloodmail = item(
  2501,
  "HP besarkan had Grit. Tyranny tukar bonus HP kepada AD untuk W, dan Retribution tambah AD bila HP Sett jatuh.",
);
const sw = item(
  3009,
  "Movement Speed bantu tukar sudut dan kekal di luar range balas.",
);
const lucidity = item(
  3158,
  "Ability Haste untuk rotation lebih rapat. Nilai tinggi kalau kau bergantung pada cooldown CC.",
);
const merc = item(
  3111,
  "MR bantu tahan magic damage. Tenacity berguna untuk CC yang tempohnya boleh dipendekkan.",
);
const steel = item(
  3047,
  "Armor dan passive bantu kau tahan auto bila lawan banyak physical damage.",
);
const sorc = item(
  3020,
  "Flat magic penetration bantu lawan MR rendah. Kurang ruang untuk defensif.",
);
const greaves = item(
  3006,
  "Attack Speed bantu letak lebih banyak auto kalau ada ruang untuk hit.",
);
export const plans: Record<string, Choice[][]> = {
  TwistedFate: [
    [roa, luden],
    [lucidity, sw, sorc, merc, steel],
    [lich, cosmic, rfc],
    [cosmic, storm, zhonya, banshee],
    [voidStaff, crypt, morello, shadow],
    [hat, zhonya, banshee, rfc],
  ],
  Viktor: [
    [luden, roa, liandry],
    [sorc, lucidity, merc, steel],
    [lich, cosmic, shadow],
    [shadow, zhonya, banshee, liandry],
    [voidStaff, crypt, morello],
    [hat, cosmic, zhonya],
  ],
  Sett: [
    [stride, bork],
    [steel, merc, sw],
    [cleaver, hull, bork],
    [hull, deadMansPlate, visage, bloodmail],
    [deadMansPlate, thorn, visage, bloodmail],
    [sterak, visage, thorn, cleaver],
  ],
  Jhin: [
    [collector, ghost],
    [sw, steel, merc],
    [ie, rfc],
    [rfc, pd, ldr, mortal],
    [ldr, mortal, blood],
    [blood, ga, maw],
  ],
  MissFortune: [
    [collector, ghost],
    [sw, greaves, merc, steel],
    [ie, blood],
    [ldr, mortal, rfc],
    [blood, pd, ga],
    [ga, blood, maw, ie],
  ],
  Xayah: [
    [er, collector],
    [greaves, sw, merc, steel],
    [navori, pd],
    [ie, ldr, mortal],
    [ldr, mortal, blood],
    [blood, ga, maw],
  ],
};
export const groups = [
  ["3053", "3156", "6673"],
  ["3036", "3033", "3071", "6694", "3302"],
  ["3135", "3137", "3302", "8010"],
  ["3003", "3004", "3119"],
  ["3068", "6664"],
  ["3748", "6631", "6698", "3074"],
  ["3100", "3508", "3078", "6662"],
  ["3006", "3009", "3047", "3111", "3158", "3020"],
];
