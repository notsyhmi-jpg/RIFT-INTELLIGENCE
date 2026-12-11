import { mastery, priorities, roles } from "../data/types.ts";
import type { Profile, Priority, Role, Mastery, Slot } from "../data/types.ts";
export const key = "rift.profile.v1";
export const empty = (): Slot[] => Array(10).fill(null);
export function fresh(): Profile {
  return {
    v: 1,
    picks: empty(),
    bans: [],
    role: "Mid",
    favorites: [],
    recent: [],
    compact: false,
    pool: [
      ["Sett", "Top", 2],
      ["TwistedFate", "Mid", 1],
      ["Viktor", "Mid", 1],
      ["Jhin", "ADC", 1],
      ["MissFortune", "ADC", 1],
      ["Xayah", "ADC", 0],
    ].map(([id, role, m]) => ({
      id: String(id),
      role: role as Role,
      mastery: mastery[Number(m)],
    })),
    priorities: { TwistedFate: ["Damage", "Movement Speed", "Health"] },
  };
}
export function restore(raw: string | null, ids: Set<string>): Profile {
  const p = fresh();
  p.pool = p.pool.filter((entry) => ids.has(entry.id));
  if (!ids.has("TwistedFate")) delete p.priorities.TwistedFate;
  try {
    const s = JSON.parse(raw ?? "null");
    if (!s || s.v !== 1) return p;
    const known = (v: unknown): v is string =>
      typeof v === "string" && ids.has(v);
    const unique = (a: unknown) =>
      Array.isArray(a) ? Array.from(new Set<string>(a.filter(known))) : [];
    p.bans = unique(s.bans).slice(0, 10);
    const used = new Set(p.bans);
    p.picks = empty().map((_, i) => {
      const id = s.picks?.[i];
      if (!known(id) || used.has(id)) return null;
      used.add(id);
      return id;
    });
    p.favorites = unique(s.favorites);
    p.recent = unique(s.recent).slice(0, 12);
    if (roles.includes(s.role)) p.role = s.role;
    if (Array.isArray(s.pool)) {
      const seen = new Set<string>();
      p.pool = s.pool.filter(
        (x: { id: string; role: Role; mastery: Mastery }) => {
          if (
            !x ||
            !known(x.id) ||
            !roles.includes(x.role) ||
            !mastery.includes(x.mastery) ||
            seen.has(x.role + x.id)
          )
            return false;
          seen.add(x.role + x.id);
          return true;
        },
      );
    }
    for (const [id, v] of Object.entries(s.priorities ?? {}))
      if (known(id) && Array.isArray(v))
        p.priorities[id] = Array.from(
          new Set<Priority>(v.filter((x) => priorities.includes(x))),
        ).slice(0, 3);
    if (typeof s.purchases?.draft === "string" && s.purchases.draft.length < 1024 &&
        s.purchases.slots && typeof s.purchases.slots === "object") {
      const slots: Record<number, string> = {};
      for (const [group, item] of Object.entries(s.purchases.slots)) {
        if (/^[0-5]$/.test(group) && typeof item === "string" && /^\d{4}$/.test(item)) slots[Number(group)] = item;
      }
      p.purchases = { draft: s.purchases.draft, slots };
    }
    p.compact = s.compact === true;
    return p;
  } catch {
    return p;
  }
}
export function choose(p: Profile, slot: number | "ban", id: string): Profile {
  if (p.picks.includes(id) || p.bans.includes(id)) return p;
  if (slot === "ban")
    return p.bans.length < 10 ? { ...p, bans: [...p.bans, id] } : p;
  if (!Number.isInteger(slot) || slot < 0 || slot > 9) return p;
  return {
    ...p,
    picks: p.picks.map((x, i) => (i === slot ? id : x)),
    recent: [id, ...p.recent.filter((x) => x !== id)].slice(0, 12),
  };
}
export function nextSlot(p: Profile, after: number) {
  for (let n = 1; n <= 10; n++) {
    const i = (after + n) % 10;
    if (!p.picks[i]) return i;
  }
  return after;
}
export function swap(p: Profile, a: number, b: number) {
  if (![a, b].every((i) => Number.isInteger(i) && i >= 0 && i < 10)) return p;
  const picks = [...p.picks];
  [picks[a], picks[b]] = [picks[b], picks[a]];
  return { ...p, picks };
}
export function togglePriority(p: Profile, id: string, priority: Priority) {
  const list = p.priorities[id] ?? [];
  if (!list.includes(priority) && list.length === 3) return p;
  return {
    ...p,
    priorities: {
      ...p.priorities,
      [id]: list.includes(priority)
        ? list.filter((x) => x !== priority)
        : [...list, priority],
    },
  };
}
