import type { Role } from "./types.ts";

// Ordered kit interactions, not observed win rates. Use the first available threat.
type Threat = [id: string, why: string];
export const personalBans: Partial<Record<Role, Record<string, Threat[]>>> = {
  Top: {
    Sett: [
      ["Vayne", "Condemn tolak Sett bila kau cuba masuk range E. Tumble boleh elak tengah W, dan Silver Bolts hukum kau bila stack HP."],
      ["Quinn", "Vault buka jarak bila Sett cuba rapat dengan Q. Lepas tu Quinn boleh sambung auto dari luar range E."],
      ["Jax", "Counter Strike boleh elak dua pukulan Q Sett dan stun kau sebelum kau sempat balas."],
    ],
    Fiora: [["Malphite", "Slow Q dan debuff attack speed E menyukarkan Fiora nak hit beberapa Vital dalam satu trade."]],
    Garen: [["Vayne", "Condemn boleh tolak Garen sebelum Q kena. Tumble bantu Vayne kekal di luar range spin."]],
    Malphite: [["Mordekaiser", "Armor Malphite kurang membantu lawan damage magic pasif Mordekaiser. R dia boleh asingkan kau daripada team."]],
  },
  Jungle: {
    JarvanIV: [["Poppy", "W Poppy boleh hentikan dash E-Q. Kau hilang jalan masuk atau jalan keluar di sungai."]],
    MasterYi: [["Rammus", "Taunt paksa Yi auto Rammus masa W dia aktif. Attack speed tinggi kau boleh makan diri."]],
    Kindred: [["LeeSin", "Dragon’s Rage boleh tendang kau keluar dari kawasan Lamb’s Respite sebelum heal masuk."]],
  },
  Mid: {
    TwistedFate: [
      ["Fizz", "E Fizz boleh elak Gold Card yang dah terbang. Lepas kad habis, kau mudah kena all-in."],
      ["Yasuo", "Wind Wall boleh sekat Gold Card dan Wild Cards sekali gus. Susah nak setup gank."],
    ],
    Viktor: [["Xerath", "Xerath boleh charge Q dari luar range trade Viktor dan paksa kau lepaskan minion."]],
    Ahri: [["Yasuo", "Wind Wall boleh sekat Charm dan Orb of Deception bila kau cuba cari pick."]],
    Zed: [["Lissandra", "Lissandra boleh guna R pada diri sendiri masa Death Mark nak meletup, kemudian tahan kau dengan W."]],
  },
  ADC: {
    Jhin: [["Draven", "Draven boleh terus kejar dengan Blood Rush masa Jhin reload. Trade panjang beri dia ruang untuk sambung kapak."]],
    MissFortune: [["Samira", "Blade Whirl boleh sekat sebahagian Bullet Time. Dash Samira pula boleh bawa dia keluar dari sudut R kau."]],
    Xayah: [["Caitlyn", "Range auto Caitlyn buat Xayah susah nak susun bulu di belakang dia untuk root dengan E."]],
    Ezreal: [["Sivir", "Sivir boleh clear wave cepat dan guna minion untuk halang Q. Spell Shield juga boleh serap skill kau."]],
  },
  Support: {
    Sett: [["Janna", "Tornado dan Monsoon boleh pisahkan Sett daripada ADC lawan sebelum kau sempat tarik dengan E."]],
    Morgana: [["Zyra", "Pokok Zyra boleh halang Dark Binding dan poke berulang boleh pecahkan Black Shield."]],
    Yuumi: [["Nautilus", "Depth Charge boleh kunci partner yang kau tumpang. Kau ikut terperangkap kalau dia tumbang."]],
  },
};

export const laneBans: Record<Role, Record<string, Threat[]>> = {
  Top: {
    tank: [
      ["Fiora", "Vital bagi true damage ikut max HP. Riposte juga boleh balas CC kau dengan stun."],
      ["Gwen", "Tengah Q boleh tembus pertahanan dengan true damage bila kau kena berdiri dekat."],
      ["Trundle", "Subjugate curi armor dan MR masa kau cuba tahan dia di depan."],
    ],
    melee: [
      ["Vayne", "Vayne boleh kite dari jauh dan guna Condemn bila kau dah rapat."],
      ["Quinn", "Vault buka jarak semula dan bagi Quinn peluang untuk sambung auto."],
      ["Gragas", "Body Slam dan R boleh putuskan trade masa kau dah masuk range melee."],
      ["Darius", "Tarikan E boleh paksa trade panjang sampai passive dia cukup stack."],
    ],
    ranged: [
      ["Malphite", "Selepas level 6, R boleh tutup jarak dengan cepat walaupun kau jaga range."],
      ["Irelia", "Irelia boleh reset Q pada minion yang rendah HP untuk sampai ke arah kau."],
      ["Camille", "Hookshot dari dinding dan R boleh perangkap kau bila wave jauh dari tower."],
    ],
  },
  Jungle: {
    dash: [["Poppy", "W Poppy boleh sekat dash kau masa contest objektif di laluan sempit."]],
    tank: [["Trundle", "Subjugate curi resist kau masa contest objektif dan Pillar boleh halang jalan keluar."]],
    general: [
      ["LeeSin", "Lee Sin boleh invade awal dan tendang kau keluar dari pit masa nak Smite."],
      ["Kindred", "Kindred boleh invade untuk mark dan guna R untuk ganggu timing Smite."],
      ["Graves", "Smoke Screen ganggu vision masa duel. Graves boleh curi camp bila lane dia boleh bantu dulu."],
      ["Vi", "R boleh kunci kau masa contest objektif walaupun kau cuba undur."],
    ],
  },
  Mid: {
    dash: [
      ["Vex", "Dash dekat Vex beri dia mark Gloom. Fear yang dia simpan boleh putuskan all-in kau."],
      ["Lissandra", "W dan R boleh kunci kau sebaik saja kau masuk untuk trade."],
    ],
    ranged: [
      ["Fizz", "E boleh elak skill penting dan R paksa kau jaga jarak lepas level 6."],
      ["Zed", "Zed boleh masuk dengan R untuk elak skill dan balik ke bayang sebelum kau balas."],
      ["Xerath", "Poke Q dari jauh boleh paksa kau recall sebelum sempat clear wave."],
    ],
    general: [
      ["Syndra", "E boleh tolak kau dan stun dari jauh bila kau mara untuk ambil minion."],
      ["Anivia", "Dinding dan slow R boleh tutup laluan keluar bila kau mara ke tengah wave."],
      ["Malzahar", "Suppression R mudahkan jungle lawan setup gank kalau kau jauh dari tower."],
    ],
  },
  ADC: {
    short: [["Caitlyn", "Caitlyn boleh auto masa kau last-hit dan pasang trap bila wave masuk tower."]],
    general: [
      ["Draven", "Damage kapak awal boleh paksa kau lepaskan farm kalau support dia dapat buka trade."],
      ["Ashe", "Slow setiap auto buat kau susah nak putuskan trade. R pula boleh setup gank."],
      ["Samira", "Bila support dia dapat CC, Samira boleh terus masuk dan guna Blade Whirl untuk sekat projektil."],
      ["Varus", "Poke Q dan root R boleh paksa kau undur sebelum sempat balas."],
    ],
  },
  Support: {
    engage: [
      ["Morgana", "Black Shield boleh tahan CC pada carry bila kau commit untuk engage."],
      ["Janna", "Tornado dan Monsoon boleh putuskan engage dan jauhkan kau daripada carry."],
    ],
    general: [
      ["Blitzcrank", "Satu hook masa kau keluar dari belakang minion boleh pisahkan kau daripada ADC."],
      ["Nautilus", "R boleh kunci target di belakang minion dan buka ruang untuk dia sambung hook."],
      ["Xerath", "Poke dari luar range boleh paksa kau dan ADC tinggalkan wave."],
      ["Zyra", "Pokok boleh kawal semak dan paksa kau ambil damage masa berebut ruang di lane."],
    ],
  },
};
