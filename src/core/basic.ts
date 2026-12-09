import { damage, has, lanes } from "../data/intelligence.ts";
import { roles, VERIFIED } from "../data/types.ts";
import type { Dataset, Role } from "../data/types.ts";
import { available } from "./build.ts";
import { count } from "./draft.ts";
// Conservative starter and keystone options only for reviewed play patterns.
const poke = new Set(["Xerath", "Lux", "Ziggs", "Velkoz"]);
const marks = new Set(["Jinx", "Twitch", "Ashe", "KogMaw"]);
const tanks = new Set(["Leona", "Nautilus", "Rell"]);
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
