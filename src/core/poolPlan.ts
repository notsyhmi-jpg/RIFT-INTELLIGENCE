import { deep, has } from "../data/intelligence.ts";
import type { Champion } from "../data/types.ts";

// Weights rank alternative purchases and keystones. They are qualitative draft judgments.
type Tactic = { ids: string[]; rune: string; weight: number; why: string };
export type DuoLane = { ally: string | null; enemy: string | null };
export const laneAllIn = (id: string) => has(id, "burst") || has(id, "catch") ||
  has(id, "engage") || id === "Yone" || id === "Viego";
const favor = (ids: string[], rune: string, weight: number, why: string): Tactic =>
  ({ ids, rune, weight, why });
const defaultFight: Record<string, [string[], string]> = {
  TwistedFate: [["3158"], "Electrocute"], Viktor: [["6655"], "ArcaneComet"],
  Jhin: [["3094"], "FleetFootwork"], MissFortune: [["3031"], "PressTheAttack"],
  Xayah: [["6675"], "LethalTempo"],
};

export function poolPlan(id: string, roster: Record<string, Champion>, opponents: string[],
  friends: string[], foes: string[], laneAlly?: string | null) {
  const names = (ids: string[]) => ids.slice(0, 2).map(x => roster[x]?.name ?? x).join(" dan ");
  const poke = opponents.filter(x => has(x, "poke"));
  const pressure = opponents.filter(laneAllIn);
  const frontline = foes.filter(x => has(x, "front"));
  const divers = foes.filter(x => has(x, "dive") || has(x, "engage") || x === "Yone");
  const cover = friends.filter(x => has(x, "peel") || has(x, "front"));
  const setup = friends.filter(x => has(x, "aoeCC") || has(x, "catch") || has(x, "engage"));
  const exposed = divers.length >= 2 && friends.length === 4 && !cover.length;
  const laneNames = names(poke.length ? poke : pressure.length ? pressure : opponents);
  let lane: Tactic | undefined, fight: Tactic | undefined;
  switch (id) {
    case "TwistedFate":
      lane = poke.length ? favor(["6655"], "ArcaneComet", 8, `Lawan poke ${laneNames}, guna Wild Cards dari jauh untuk trade tanpa perlu masuk range Gold Card.`)
        : pressure.length ? favor(["6657"], "PhaseRush", 8, `Lawan ${laneNames}, simpan Gold Card untuk balas engage. HP bantu tahan burst dan kau perlukan ruang untuk keluar selepas combo.`)
        : favor(["3100"], "Electrocute", 5, `Lawan ${laneNames}, cari trade pendek dengan Gold Card, Q dan satu lagi auto sebelum undur.`);
      if (exposed) fight = favor(["4629", "3157"], "PhaseRush", 11, `${names(divers)} boleh terus ke arah kau. Simpan stun untuk diver pertama dan cari ruang untuk rotation kad seterusnya.`);
      else if (setup.length) fight = favor(["3094", "3158"], "Electrocute", 8, `Susul tangkapan ${names(setup)} dengan Gold Card. Kau ada masa untuk sambung Q dan auto pada sasaran yang sama.`);
      else if (frontline.length) fight = favor(["4629"], "PhaseRush", 6, `Kite ${names(frontline)} sementara Pick a Card cooldown supaya kau boleh keluarkan stun kedua.`);
      break;
    case "Viktor":
      lane = poke.length ? favor(["6655", "4645"], "ArcaneComet", 8, `Trade dengan E dari luar range ${laneNames}. Proc spell lebih mudah digunakan daripada berjalan dekat untuk auto selepas Q.`)
        : pressure.length ? favor(["6657", "4629"], "PhaseRush", 8, `Shield Q bantu serap trade ${laneNames}. HP dan peluang untuk reposition penting bila dia sambung combo.`)
        : favor(["3100"], "Electrocute", 5, `Kalau ${laneNames} masuk range Q, sambung empowered auto dan E untuk trade pendek.`);
      if (exposed) fight = favor(["4629", "3157"], "PhaseRush", 11, `Letak Gravity Field antara kau dengan ${names(divers)}. Kau perlukan masa untuk beralih posisi sebelum E seterusnya.`);
      else if (frontline.length >= 2) fight = favor(["6653", "3135"], "ArcaneComet", 11, `${names(frontline)} boleh tahan ruang depan. Main dari belakang W dan guna E serta R berulang kali pada mereka.`);
      else if (setup.length) fight = favor(["6655", "4645"], "ArcaneComet", 7, `CC ${names(setup)} bantu E, comet dan tick R kena sebelum sasaran keluar dari kawasan tu.`);
      break;
    case "Jhin":
      lane = poke.length || pressure.length ? favor(["3094", "3009"], "FleetFootwork", 9, `Lawan ${laneNames}, ambil satu tembakan bila selamat dan guna gerakan Fleet untuk undur sebelum reload.`)
        : favor(["6676", "3031"], "FleetFootwork", 4, `Main sekitar peluru keempat lawan ${laneNames}. Fleet bantu tukar posisi semasa reload.`);
      if (exposed || frontline.length >= 2) fight = favor(["3094", "3036"], "FleetFootwork", 10, `Ambil satu tembakan, kemudian jaga jarak semasa reload bila ${names(exposed ? divers : frontline)} mara.`);
      else if (setup.length) fight = favor(["6676", "3031"], "DarkHarvest", 7, `Susul hit ${names(setup)} dengan W. Peluru keempat atau Curtain Call boleh kutip Dark Harvest bila sasaran dah rendah HP.`);
      break;
    case "MissFortune":
      lane = poke.length ? favor(["3142", "3009"], "ArcaneComet", 8, `E boleh slow ${laneNames} dari jauh untuk mudahkan comet kena. Simpan Q bounce bila ada minion yang sesuai.`)
        : pressure.length ? favor(["3009", "3072"], "FleetFootwork", 7, `Bila engage ${laneNames} masih ready, ambil trade pendek dan bergerak keluar sebelum kena CC.`)
        : favor(["6676"], "PressTheAttack", 5, `Lawan ${laneNames}, auto–Q–auto pada champion yang sama bagi peluang untuk aktifkan Press the Attack.`);
      if (exposed) fight = favor(["3046", "3026"], "FleetFootwork", 11, `Bila ${names(divers)} masih boleh lompat masuk, kekal bergerak antara auto dan simpan Bullet Time sampai ancaman tu commit.`);
      else if (setup.length && frontline.length < 2) fight = favor(["6676", "3031"], "DarkHarvest", 9, `Tunggu CC ${names(setup)} sebelum channel Bullet Time. Crit menyokong wave R, dan hit pada musuh rendah HP boleh aktifkan Dark Harvest.`);
      else if (frontline.length) fight = favor(["3036", "3006"], "PressTheAttack", 8, `Guna Attack Speed W untuk terus auto ${names(frontline)} pada target yang sama bila R cooldown.`);
      break;
    case "Xayah":
      lane = poke.length ? favor(["3009", "3046"], "FleetFootwork", 9, `Lawan poke ${laneNames}, ambil auto pendek untuk pulih dan keluar. Memaksa trade panjang semata-mata untuk feather boleh makan diri.`)
        : favor(["3508", "6675"], "LethalTempo", 5, `Lawan ${laneNames}, selit auto selepas Q dan susun tiga feather untuk ancam root E.`);
      if (exposed) fight = favor(["3046", "3026"], "FleetFootwork", 11, `Simpan R bila ${names(divers)} masuk. Gerak ke tepi supaya laluan balik feather melintasi diver sebelum tekan E.`);
      else if (cover.length || frontline.length >= 2) fight = favor(["6675", "3006"], "LethalTempo", 10,
        (cover.length ? `${names(cover)} boleh cover kau.` : `${names(frontline)} bagi sasaran untuk auto di depan.`) +
        " Auto berulang dengan W bina stack Lethal Tempo dan letak feather untuk root E.");
      break;
    default: return [];
  }
  if (laneAlly && opponents.length && !poke.length &&
      (has(laneAlly, "catch") || has(laneAlly, "engage"))) {
    const catchWhy = `Kalau ${names([laneAlly])} tangkap ${names(opponents)}, `;
    if (id === "MissFortune")
      lane = favor(["6676", "3006"], "PressTheAttack", 8, catchWhy + "MF ada ruang untuk auto–Q–auto pada sasaran sama.");
    if (id === "Xayah")
      lane = favor(["3508", "6675"], "LethalTempo", 8, catchWhy + "susun auto dan feather sepanjang CC supaya E sambung root.");
    if (id === "Jhin")
      lane = favor(["6676", "3031"], "DarkHarvest", 7, catchWhy + "sambung W dan simpan peluru keempat untuk sasaran yang dah cedera.");
  }
  if (!fight && (friends.length >= 2 || foes.length >= 2)) {
    const [items, rune] = defaultFight[id];
    fight = favor(items, rune, 3, deep[id].fight);
  }
  // A bot duo alone gives stronger evidence about lane trades than a future 5v5.
  if (fight && foes.length < 3 && friends.length < 2) fight.weight *= 0.6;
  return [opponents.length && lane ? { ...lane, phase: "Lane" } : null,
    fight ? { ...fight, phase: "Teamfight" } : null].filter(t => t !== null);
}
