export interface Sprite {
  sprite: string;
  x: number;
  y: number;
  w: number;
  h: number;
  full: string;
}
export interface Spell {
  name: string;
  description: string;
  cooldown: number[];
}
export interface Champion {
  id: string;
  key: string;
  name: string;
  image: Sprite;
  tags: string[];
  stats: Record<string, number>;
  passive: { name: string; description: string };
  spells: Spell[];
}
export interface Item {
  name: string;
  description: string;
  image: Sprite;
  stats: Record<string, number>;
  gold: { total: number; purchasable: boolean };
  maps: Record<string, boolean>;
  requiredChampion?: string;
  requiredAlly?: string;
  inStore?: boolean;
  specialRecipe?: number;
  tags: string[];
}
export interface Rune {
  id: number;
  key: string;
  name: string;
  icon: string;
  shortDesc: string;
  longDesc: string;
}
export interface Tree {
  id: number;
  key: string;
  name: string;
  icon: string;
  slots: { runes: Rune[] }[];
}
export interface Summoner {
  id: string;
  name: string;
  description: string;
  image: Sprite;
  modes: string[];
}
export interface Dataset {
  version: string;
  champions: Record<string, Champion>;
  items: Record<string, Item>;
  runes: Tree[];
  summoners: Record<string, Summoner>;
}
export const roles = ["Top", "Jungle", "Mid", "ADC", "Support"] as const;
export type Role = (typeof roles)[number];
export const priorities = [
  "Damage",
  "Movement Speed",
  "Health",
  "Armor & Magic Resistance",
  "Ability Haste",
  "Attack Speed",
  "Sustain",
  "Penetration",
] as const;
export type Priority = (typeof priorities)[number];
export const mastery = ["Baru belajar", "Dah biasa", "Main Champion"] as const;
export type Mastery = (typeof mastery)[number];
export type Slot = string | null;
export interface Profile {
  v: 1;
  picks: Slot[];
  bans: string[];
  role: Role;
  favorites: string[];
  recent: string[];
  pool: { id: string; role: Role; mastery: Mastery }[];
  priorities: Record<string, Priority[]>;
  compact: boolean;
  purchases?: { draft: string; slots: Record<number, string> };
}
export const VERIFIED = "16.23.1";
export const plain = (html: string) =>
  html
    .replace(/<br\s*\/?\s*>/gi, " · ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
