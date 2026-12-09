import { softCap } from "./math.ts";
// Isolated examples. Only verified rune effects appear, without stacking other buffs.
export function runeEffect(key: string, ranged: boolean, ms: number) {
  if (key === "DarkHarvest")
    return "Pada 0 soul, 0 bonus AD dan 0 AP, proc beri 30 raw adaptive damage pada champion di bawah 50% HP. Setiap soul tambah 11 sebelum resistance.";
  const f = (n: number) =>
    n.toLocaleString("ms-MY", { maximumFractionDigits: 2 });
  if (key === "PhaseRush" || key === "FleetFootwork") {
    const surge = key === "PhaseRush",
      bonus = (surge ? 0.48 : 0.2) * (ranged ? 0.75 : 1);
    return (
      "Kalau proc dengan MS asas " +
      ms +
      " tanpa buff lain, raw MS jadi " +
      f(ms * (1 + bonus)) +
      " dan lepas soft cap jadi " +
      f(softCap(ms * (1 + bonus))) +
      " untuk " +
      (surge ? "4" : "1") +
      " saat."
    );
  }
  if (key === "Conqueror")
    return (
      "Pada 12 stack, contoh 500 damage lepas mitigation ke champion pulihkan " +
      f(500 * (ranged ? 0.05 : 0.08)) +
      " HP sebelum modifier heal."
    );
  if (key === "LethalTempo")
    return (
      "Enam stack beri " +
      (ranged ? "24%" : "36%") +
      " bonus Attack Speed sebelum had attack speed. Kena terus hit champion untuk kekalkan stack."
    );
  if (key === "PressTheAttack")
    return "Selepas proc, contoh 200 damage yang layak diamp jadi 216 sebelum resistance. Damage proc pertama dikira berasingan.";
  if (key === "Electrocute")
    return "Contoh level 1, 0 bonus AD dan 40 AP: satu proc beri 72 raw adaptive damage sebelum resistance.";
  if (key === "ArcaneComet")
    return "Contoh level 1, 0 bonus AD dan 40 AP: comet yang kena beri 17 raw adaptive damage sebelum bonus jarak dan resistance.";
  return "Pengiraan belum disahkan untuk rune ni.";
}
