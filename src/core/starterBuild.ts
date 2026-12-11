import { kitRoute } from "../data/kitBuilds.ts";
import { has } from "../data/intelligence.ts";
import type { Dataset, Role } from "../data/types.ts";
import { available, compatible } from "./build.ts";
import { basicDuty } from "./basic.ts";

export function starterBuild(d: Dataset, id: string, role: Role, friends: string[], foes: string[], lane: string | null) {
  const route = kitRoute(id);
  if (!["16.23.1", "16.24.1"].includes(d.version) || !d.champions[id] || !route) return null;
  const support = role === "Support";
  let family = route.family;
  let items = [...route.items];
  let why = route.why;
  if (support && (family === "tank" || ["Galio", "TahmKench", "Poppy", "Maokai"].includes(id))) {
    family = "tank";
    items = ["3190", "3111", "3109", "3050", "3075"];
    why = "Locket bagi shield kawasan bila lawan engage. Knight’s Vow bantu kau jaga carry yang selalu kena fokus.";
  } else if (support && ["Seraphine", "Karma", "Ivern"].includes(id)) {
    family = "enchanter";
    items = ["6620", "3158", "3107", "6617", "6616"];
    why = "Guna poke bila selamat, kemudian heal atau shield kawan untuk manfaat Echoes of Helia.";
  } else if (support && id === "Pyke") {
    items = ["3179", "3158", "3142", "3814", "3026"];
    why = "Umbral Glaive bantu buang vision sebelum cari hook. Gerakan dan lethality mudahkan kau roam.";
  } else if (support && id === "Senna") {
    items = ["3095", "3009", "3094", "3036", "3031"];
  } else if (support && family === "mage") {
    items = ["6653", "3020", "3116", "3157", "3135"];
    why = "Burn dan HP bantu kau poke sebelum objektif. Simpan stasis untuk lawan yang boleh lepasi frontline.";
  } else if (support) {
    items = items.slice(0, 5);
  }
  const start = support ? "3865" : role === "Jungle" ? "1103" : route.starter;
  const magic = foes.filter(x => has(x, "magic"));
  const physical = foes.filter(x => has(x, "physical"));
  const divers = foes.filter(x => has(x, "dive"));
  const tanks = foes.filter(x => has(x, "front"));
  const notes: string[] = [];
  const names = (ids: string[]) => ids.slice(0, 2).map(key => d.champions[key]?.name ?? key).join(" dan ");
  const isFront = family === "tank" || family === "fighter";
  if (isFront && magic.length >= 2 && magic.length > physical.length) {
    items[1] = "3111";
    if (items[0] === "3068") items[0] = "6664";
    notes.push(`Ambil MR awal bila ${names(magic)} jadi ancaman. Kalau auto physical yang paling sakit nanti, timbang Plated Steelcaps.`);
  } else if (isFront && physical.length >= 2 && physical.length > magic.length) {
    items[1] = "3047";
    notes.push(`Steelcaps bagi armor lawan ${names(physical)}. Nilai pasifnya paling terasa bila kau banyak kena auto.`);
  }
  // Move an existing purchase forward without losing another inventory slot.
  const promote = (key: string, index: number) => {
    const at = items.indexOf(key);
    if (at <= index) return false;
    items.splice(index, 0, items.splice(at, 1)[0]);
    return true;
  };
  const duty = basicDuty(d, id, role, friends, foes);
  if (duty.item && items.includes(duty.item) && promote(duty.item, 2)) notes.push(duty.why);
  const diver = divers.some(x => has(x, "burst") || !has(x, "front")) && !friends.some(x => has(x, "peel") || has(x, "front"));
  if (diver && (family === "mage" || family === "marksman" || family === "assassin")) {
    const key = family === "mage" ? "3157" : "3026";
    // Keep mana stacking and the first damage item intact.
    const index = id === "Ezreal" || id === "Jayce" || items[2] === "3003" ? 3 : 2;
    if (promote(key, index)) notes.push(`${names(divers)} boleh terus masuk ke arah kau. Dahulukan ${d.items[key]?.name} kalau kau selalu jadi sasaran pertama. Kalau kawan boleh peel, sambung item damage dulu.`);
  } else if (tanks.length >= 2) {
    const pen = items.find(k => ["3036", "6694", "3135", "3071", "3302"].includes(k));
    const index = items[2] === "3004" || items[2] === "3003" ? 3 : 2;
    if (pen && promote(pen, index)) notes.push(`Kalau ${names(tanks)} mula beli resist, awal sikit ambil ${d.items[pen]?.name} supaya damage kau masih lepas.`);
  }
  const tear = items.some(k => k === "3003" || k === "3004");
  if (tear) notes.unshift("Ambil Tear of the Goddess masa recall awal untuk mula kumpul stack.");
  if (support) notes.push("Simpan satu slot untuk upgrade World Atlas bila quest support siap.");
  if (!available(d.items[start], id) || items.some((key, i) =>
    !available(d.items[key], id) || !compatible(items.slice(0, i), key))) return null;
  return { start, items, why, notes };
}
