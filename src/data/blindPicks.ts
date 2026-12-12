import type { Role } from "./types.ts";

// Ordered by independence early, then usefulness from behind and flexibility
// in a 5v5. These are scouting judgments for the bundled kits.
type BlindPick = { id: string; why: string; risk: string };
function pick(id: string, why: string, risk: string): BlindPick {
  return { id, why, risk };
}

export const blindPicks: Record<Role, BlindPick[]> = {
  Top: [
    pick("Gragas", "Q boleh ambil minion dari jauh dan passive bantu pulih HP. R boleh buka fight atau tolak diver dari carry.", "Simpan E untuk keluar kalau jungle lawan belum nampak."),
    pick("Ornn", "Q bantu farm bila kena tekan. Walaupun kalah lane, kau masih boleh buka fight dari jauh dengan R dan jadi frontline.", "Jangan bazir E untuk masuk kalau wave jauh dari tower kau."),
    pick("Gnar", "Mini Gnar boleh farm dari jauh dan lompat keluar. Mega Gnar bagi team pilihan engage atau peel.", "Kena jaga Rage sebelum fight objektif."),
    pick("Shen", "W boleh sekat auto dan R boleh selamatkan kawan walaupun lane kau susah.", "Urus wave sebelum guna R supaya tower tak terdedah."),
    pick("Renekton", "Q bantu pulih HP dan E boleh masuk atau keluar. Stun W masih berguna untuk kunci carry.", "Simpan dash kedua bila belum tahu posisi jungle lawan."),
  ],
  Jungle: [
    pick("JarvanIV", "Combo E-Q boleh buka gank atau bawa kau keluar dari invade. R boleh asingkan carry walaupun kau ketinggalan gold.", "Buka balik dinding R kalau kau terperangkap bersama target yang lebih kuat."),
    pick("Vi", "Q boleh lintas dinding dan R boleh kunci satu target untuk team susul. Kau masih berguna bila farm tertinggal.", "Semak jarak kawan sebelum commit dengan R."),
    pick("Sejuani", "Q bagi jalan keluar dan R boleh mulakan fight dari jauh. Kau juga boleh tunggu dekat carry untuk balas dive.", "Stack E lebih mudah bila ada kawan melee."),
    pick("Amumu", "Clear kawasan dan CC R bagi kau peluang untuk bantu banyak lane dan teamfight walaupun kurang gold.", "Elak duel awal kalau lane berdekatan tak boleh bantu."),
    pick("Zac", "Passive bagi peluang kedua dan E boleh buka fight dari sudut luar vision. Kau boleh tukar tugas kepada peel.", "Musuh boleh ganggu charge E kalau nampak kau awal."),
  ],
  Mid: [
    pick("Ahri", "Q boleh clear wave dari jauh. Lepas level 6, dash R bantu elak gank atau cari sudut Charm untuk team.", "Sebelum level 6, simpan E kalau belum nampak jungle lawan."),
    pick("Lissandra", "E bagi jalan keluar, W boleh hentikan dive dan R boleh lindungi diri atau kunci carry. CC tetap berguna kalau kau kalah lane.", "Range pendek, jadi jangan paksa trade lawan poke."),
    pick("Orianna", "Boleh farm dari jauh dan guna shield atau gerakan untuk bantu kawan. R boleh buka fight atau jaga backline.", "Kau tak ada dash. Jaga posisi bola dan elak push tanpa vision."),
    pick("Malzahar", "Passive boleh serap skill pembuka dan E bantu clear wave. R bagi setup mudah untuk gank.", "Cari posisi selamat sebab kau perlu berdiri diam masa channel R."),
    pick("Lux", "E boleh clear dari jauh. Shield dan root masih bantu team walaupun burst kau belum kuat.", "Simpan Q untuk lindungi diri kalau lawan boleh lompat masuk."),
  ],
  ADC: [
    pick("Ezreal", "Q boleh ambil minion dari jauh walaupun support roam. E bagi jalan keluar dan kau masih boleh poke sebelum fight.", "Simpan E untuk elak engage. Damage jatuh kalau Q selalu tersasar."),
    pick("Sivir", "Q dan W bantu clear wave bila lane susah. E boleh sekat satu spell dan R bantu team masuk atau undur.", "Range auto pendek. Pilih betul-betul skill yang nak disekat."),
    pick("Xayah", "Feather dan root E bantu jaga ruang sendiri. R boleh elak engage walaupun team kurang peel.", "Lawan poke jarak jauh, utamakan farm dan elak kejar trade."),
    pick("Caitlyn", "Range auto panjang bantu farm dari posisi selamat. Trap boleh kawal laluan dan E bantu buka jarak.", "Simpan E bila ancaman dive belum muncul."),
    pick("Tristana", "W boleh bawa kau keluar dan R boleh tolak diver. Kalau lane tenang, kau boleh tekan tower.", "Damage kawasan E boleh buat wave tertolak walaupun kau nak freeze."),
  ],
  Support: [
    pick("Karma", "Boleh poke dengan Q atau guna shield dan gerakan E untuk selamatkan carry. Mantra E bantu team masuk atau berundur.", "Kau tak ada hard engage segera. Jaga jarak masa cuba root dengan W."),
    pick("Rakan", "W boleh buka fight dan E boleh bawa kau balik ke kawan. Kau juga boleh simpan CC untuk peel.", "Pastikan ada kawan dalam range E sebelum masuk."),
    pick("Thresh", "Q boleh cari pick, E boleh ganggu engage dan lantern bagi kawan jalan keluar. Kau boleh tukar tugas ikut ADC.", "Hook perlukan timing. Kau tak wajib ikut masuk bila Q kena."),
    pick("Nami", "W boleh heal sambil trade dan E bantu kawan susul. R boleh buka fight atau halang lawan mara.", "Kau mudah kena burst kalau berdiri terlalu depan."),
    pick("Janna", "Q dan R bantu pisahkan diver daripada carry. Shield masih berguna bila lane tertekan.", "Kalau team perlukan engage, tunggu lawan tersalah posisi dulu."),
  ],
};
