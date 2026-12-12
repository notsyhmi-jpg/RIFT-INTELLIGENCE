import type { Role } from "./types.ts";
// Ordered purchases on the two bundled Summoner's Rift shops. A row groups kits
// that can use the same opening and six-slot inventory, not a win-rate sample.
export type BuildFamily = "fighter" | "tank" | "marksman" | "assassin" | "mage" | "enchanter";
type Route = { family: BuildFamily; starter: string; items: string[]; why: string };
const routes = new Map<string, Route>();
function route(champions: string, family: BuildFamily, starter: string, items: string, why: string) {
  const plan = { family, starter, items: items.split(" "), why };
  for (const id of champions.split(" ")) {
    if (routes.has(id)) throw Error("Duplicate item route: " + id);
    routes.set(id, plan);
  }
}

route("Ezreal", "marksman", "1055", "3078 3158 3004 3161 6694 3026",
  "Mystic Shot (Q) boleh aktifkan Spellblade dari jauh. Trinity Force bagi spike pertama, kemudian Manamune bantu kau terus poke. Bila Tear cukup stack, Manamune bertukar jadi Muramana.");
route("Lucian Gangplank Smolder Corki", "marksman", "1055", "3508 3158 3031 3094 3036 3072", "Selang-selikan skill dan hit untuk guna Spellblade. Crit dan penetration sambung damage bila game makin panjang.");
route("Jhin Caitlyn", "marksman", "1055", "3095 3009 3031 3094 3036 3072", "Ambil trade pendek dari jauh. Crit dan Rapid Firecannon bantu kuatkan hit bila target masuk range.");
route("Jinx Aphelios Ashe Sivir Tristana Xayah Zeri Yunara", "marksman", "1055", "3032 3006 3031 3046 3036 3072", "Attack Speed dan crit bantu kau terus hit dalam teamfight. Infinity Edge kuatkan crit bila item pertama dah siap.");
route("Draven MissFortune Samira", "marksman", "1055", "6676 3006 3031 3072 3036 3026", "AD dan crit kuatkan damage awal. Lifesteal bantu kau pulih antara fight.");
route("KogMaw Varus Kalista Vayne Twitch Kaisa", "marksman", "1055", "3153 3006 3124 3302 3091 3026", "Auto berulang guna on-hit. Attack Speed dan Guinsoo bantu kau tekan sasaran yang boleh kau hit dengan selamat.");
route("Quinn Akshan Kindred", "marksman", "1055", "6672 3006 6676 3031 3036 3026", "Guna mobiliti untuk sambung auto. Kraken Slayer bantu trade berulang sebelum kau tambah crit.");
route("Senna", "marksman", "1055", "3095 3009 3094 3031 3036 3026", "Cari auto pendek dari jarak selamat. Range tambahan bantu kau kutip soul dan undur.");
route("Graves", "marksman", "1055", "3142 3047 6676 3031 3036 3072", "Lethality kuatkan tembakan awal. Crit dan penetration bantu bila musuh mula beli armor.");
route("Nilah", "marksman", "1055", "6676 3006 6673 3031 3036 3072", "Crit kuatkan ancaman all-in. Shieldbow bantu kau kekal dalam jarak melee bila lawan balas.");
route("Yasuo Yone Tryndamere", "fighter", "1055", "3153 3006 6673 3031 6333 3026", "Attack Speed bantu trade panjang. Shieldbow bagi ruang untuk terus hit masa HP jatuh.");
route("Sett Darius Garen Gnar Nocturne", "fighter", "1055", "6631 3047 3071 3053 3742 3065", "Slow Stridebreaker bantu kau kekal dekat target. HP dan pertahanan bagi masa untuk sambung trade.");
route("Fiora Camille", "fighter", "1055", "3078 3047 3074 6333 3053 3026", "Spellblade sesuai dengan auto lepas skill. Hydra bantu clear wave dan sustain masa tekan side lane.");
route("Jax Trundle Nasus Yorick", "fighter", "1055", "3078 3047 3181 3053 3742 3065", "Spellblade kuatkan hit lepas skill. HP dan pertahanan bantu kau kekal di depan atau tekan side lane.");
route("Irelia MasterYi Belveth Warwick", "fighter", "1055", "3153 3047 3124 3091 6333 3026", "Utamakan on-hit dan Attack Speed untuk fight panjang. Ambil pertahanan bila lawan mula fokus kau.");
route("LeeSin Vi XinZhao JarvanIV MonkeyKing Briar RekSai Renekton Pantheon Riven Aatrox Ambessa Kled Zaahen", "fighter", "1055", "6610 3047 3071 3053 6333 3065", "Sundered Sky bagi damage dan sustain bila kau rapat. Cleaver dan HP bantu kau tahan ruang untuk team.");
route("Hecarim", "fighter", "1055", "3161 3158 3071 3053 6333 3065", "Shojin bantu rotation skill dalam fight panjang. HP bagi ruang untuk terus tekan selepas engage.");
route("Kayn", "fighter", "1055", "6692 3158 3071 3161 3053 6333", "Laluan Rhaast untuk fight panjang. Eclipse dan Cleaver sesuai bila kau perlu lawan frontline.");
route("Viego", "fighter", "1055", "6672 3047 3078 3053 6333 3026", "Sambung auto lepas skill untuk tekan target pertama. Sterak bantu kau hidup sampai peluang possession.");
route("Illaoi Olaf Urgot", "fighter", "1055", "3071 3047 3053 2501 3742 3065", "Untuk laluan physical, AD dan HP bantu trade panjang. Beli resist ikut siapa yang boleh terus hit kau.");
route("Jayce", "assassin", "1055", "6692 3158 3004 6694 3814 3026", "Eclipse kuatkan trade pendek. Mana dan haste bantu kau poke sebelum tukar stance untuk masuk.");
route("Zed Talon Naafiri Qiyana Khazix Rengar Shaco Pyke", "assassin", "1055", "3142 3158 6698 3814 6694 3026", "Laluan AD untuk cari carry dari sisi. Lethality bantu burst awal dan Edge of Night bantu masa masuk.");
route("Ornn Sion KSante Shen TahmKench Poppy Malphite Chogath DrMundo Skarner Sejuani Rammus Nunu Maokai Amumu Zac", "tank", "1054", "3068 3047 2502 3065 3075 6665", "Burn bantu clear sambil kekal dekat lawan. Campur armor dan MR supaya kau sempat guna CC atau zoning lagi.");
route("Leona Rell Alistar Nautilus Blitzcrank Braum Thresh Rakan Taric", "tank", "1054", "3190 3111 3109 3050 3075 3065", "Locket lindungi kawan masa engage sampai. Knight’s Vow sesuai bila ada carry yang perlu kau jaga.");
route("Ivern Janna Karma Lulu Milio Nami Sona Soraka Yuumi Renata", "enchanter", "1056", "6617 3158 3107 3504 6621 3222", "Kuatkan heal atau shield dulu. Redemption bantu bila beberapa kawan kena damage serentak.");
route("Bard Zilean", "enchanter", "1056", "2065 3158 3107 3190 3222 2504", "Gerakan dari Shurelya bantu kawan masuk atau keluar fight. Tambah perlindungan untuk carry selepas tu.");
route("Ahri Aurora Annie Hwei Leblanc Lissandra Lux Mel Neeko Syndra Veigar Velkoz Vex Xerath Ziggs Zoe Viktor", "mage", "1056", "6655 3020 4645 3089 3135 3157", "Mana untuk clear wave dan poke. AP dan magic penetration kuatkan rotation bila kau dapat sudut untuk hit.");
route("Brand Malzahar Zyra Fiddlesticks Karthus Taliyah AurelionSol Morgana Heimerdinger", "mage", "1056", "2503 3020 6653 3116 3135 3157", "Mana dan burn sesuai bila spell kau kerap kena. Slow bantu team susul damage pada target yang sama.");
route("Anivia Cassiopeia Ryze Kassadin", "mage", "1056", "6657 3020 3003 3089 3135 3157", "Rod of Ages dan Tear bantu mana untuk beberapa rotation. Mulakan stack awal supaya item sempat matang.");
route("Orianna Seraphine", "mage", "1056", "3003 3158 3089 3135 3157 4629", "Mana dan haste bantu clear wave sambil simpan spell untuk teamfight. AP kuatkan rotation seterusnya.");
route("Diana Ekko Fizz Akali Gragas Sylas Evelynn Nidalee Katarina Elise", "mage", "1056", "3152 3020 3100 3157 3089 3135", "Rocketbelt bantu rapat untuk combo. AP dan stasis beri pilihan untuk masuk, lepaskan damage dan tunggu cooldown.");
route("Azir Gwen Kayle Teemo Locke", "mage", "1056", "3115 3006 3089 3157 3135 4645", "AP dan Attack Speed sesuai bila auto sebahagian daripada rotation. Simpan stasis untuk saat lawan sampai dekat kau.");
route("Rumble Lillia Singed Mordekaiser", "mage", "1056", "6653 3020 4633 3157 3089 3135", "AP dan HP bagi ruang untuk terus dekat dengan target. Riftmaker bantu fight yang berlarutan.");
route("TwistedFate", "mage", "1056", "6657 3158 3100 3094 3157 3089", "Rod of Ages bantu bertahan dalam lane. Spellblade kuatkan hit kad dan Rapid Firecannon tambah jarak tangkapan.");
route("Galio Swain", "mage", "1056", "6657 3111 4633 3157 3089 3135", "AP dan HP bantu tahan serangan balas bila kau masuk kawasan fight. Stasis bagi masa untuk kawan susul.");
route("Kennen Vladimir", "mage", "1056", "3152 3020 4629 3089 3157 3135", "Rocketbelt bantu cari sudut untuk R. Haste dan gerakan bantu kau cari rotation seterusnya.");
route("Volibear Udyr Shyvana", "fighter", "1055", "3078 3047 3161 3053 3742 3065", "Laluan bruiser untuk selang-selikan skill dengan auto. HP dan pertahanan bantu kau kekal dalam melee.");
export function kitRoute(id: string, role: Role) {
  const route = routes.get(id);
  if (!route) return null;
  const support = role === "Support";
  let family = route.family;
  let items = [...route.items];
  if (support && (family === "tank" || ["Galio", "TahmKench", "Poppy", "Maokai"].includes(id))) {
    family = "tank";
    items = ["3190", "3111", "3109", "3050", "3075"];
  } else if (support && ["Seraphine", "Karma", "Ivern"].includes(id)) {
    family = "enchanter";
    items = ["6620", "3158", "3107", "6617", "6616"];
  } else if (support && id === "Pyke") {
    items = ["3179", "3158", "3142", "3814", "3026"];
  } else if (support && id === "Senna") {
    items = ["3095", "3009", "3094", "3036", "3031"];
  } else if (support && family === "mage") {
    items = ["6653", "3020", "3116", "3157", "3135"];
  } else if (support) {
    items = items.slice(0, 5);
  }
  const start = support ? "3865" : role === "Jungle" ? "1103" : route.starter;
  return { family, start, items, why: support ? undefined : route.why };
}
