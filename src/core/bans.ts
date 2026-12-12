import { laneBans, personalBans } from "../data/banMatchups.ts";
import { has, lanes } from "../data/intelligence.ts";
import { roles, type Dataset, type Profile, type Role } from "../data/types.ts";

// Only dashes that can be interrupted. Blinks and unstoppable movement don't qualify.
const dash = new Set(("Ahri Akali Akshan Ambessa Aurora Azir Diana Ekko Fizz Galio Gragas Gwen Irelia JarvanIV Jax Khazix Kindred " +
  "Leblanc LeeSin Naafiri Nidalee Pantheon Qiyana RekSai Riven Sejuani Sylas Talon Tristana Vi Viego MonkeyKing XinZhao Yasuo Yone Zac").split(" "));

export function suggestBan(d: Dataset, p: Profile, id: string, role: Role) {
  const champ = d.champions[id];
  if (!champ || p.bans.length >= 10 || p.bans.includes(id) || !["16.23.1", "16.24.1"].includes(d.version)) return null;
  const range = champ.stats.attackrange;
  const tank = champ.tags.includes("Tank") && has(id, "front");
  const groups: Record<Role, string[]> = {
    Top: [tank ? "tank" : "", range < 300 ? "melee" : "ranged"],
    Jungle: [dash.has(id) ? "dash" : "", tank ? "tank" : ""],
    Mid: [dash.has(id) ? "dash" : "", range >= 300 ? "ranged" : ""],
    ADC: [range < 550 ? "short" : ""],
    Support: [has(id, "engage") || has(id, "hook") || has(id, "catch") ? "engage" : ""],
  };
  const specific = personalBans[role]?.[id] ?? [];
  const fallback = [...groups[role], "general"].flatMap(group => laneBans[role][group] ?? []);
  const unavailable = new Set([id, ...p.picks, ...p.bans]);
  for (const option of [...specific, ...fallback]) {
    const [target, why] = option;
    if (!unavailable.has(target) && d.champions[target] && lanes[role].has(target))
      return { target, why, specific: specific.includes(option) };
  }
  return null;
}

// Preview the natural role for champions outside the selected slot, e.g. Sett on a fresh Mid board.
export function previewRole(id: string, slot: Role) {
  return lanes[slot].has(id) ? slot : roles.find(r => lanes[r].has(id)) ?? slot;
}
