import { championJobs, type Job, type Trigger } from "../data/championJobs.ts";
import { has, attackThreat, reducibleControl, type Trait } from "../data/intelligence.ts";
import type { Dataset, Role } from "../data/types.ts";
import { pickNames } from "./composition.ts";
import { laneAllIn, type DuoLane } from "./poolPlan.ts";

const duties: Record<Job, [string, string]> = {
  anchor: ["Pegang ruang depan", "Kalau lawan lepasi kau, patah balik dan halang laluan ke carry."],
  bruiser: ["Bertahan dalam fight panjang", "Kalau kawan tak sempat ikut, ambil trade pendek dan tunggu cooldown."],
  engage: ["Buka fight untuk team", "Kalau carry kau kena dive dulu, simpan CC untuk counter-engage."],
  guard: ["Jaga carry", "Kalau carry dah selamat, mara dengan team untuk kawal kawasan objektif."],
  control: ["Kawal laluan masuk", "Kalau lawan masuk dari sisi, alih zon kawalan ke arah carry kau."],
  poke: ["Poke sebelum fight", "Kalau diver masih simpan gap closer, undur dan serang target terdekat."],
  flank: ["Cari sudut ke backline", "Kalau carry lawan masih ada perlindungan, tunggu CC keluar sebelum masuk."],
  side: ["Tekan side lane", "Bila objektif hampir muncul, tolak wave dulu dan cari laluan untuk join team."],
  marks: ["Bekalkan damage berterusan", "Kalau ruang menembak makin sempit, kite target terdekat dan simpan jalan keluar."],
  catch: ["Tangkap lawan yang terpisah", "Kalau team lawan bergerak rapat, tunggu mereka masuk dan balas dari sisi carry."],
};

export function planJob(d: Dataset, id: string, role: Role, friends: string[], foes: string[], lane: string | null, duo?: DuoLane) {
  const kit = championJobs[id];
  const name = (ids: string[]) => pickNames(ids, d.champions);
  const tagged = (ids: string[], ...traits: Trait[]) => ids.filter(x => traits.some(t => has(x, t)));
  const front = tagged(foes, "front");
  const setup = tagged(friends, "engage", "catch", "aoeCC");
  const cover = tagged(friends, "front", "peel");
  const allies = tagged(friends, "dps", "poke", "late").filter(x => !has(x, "front"));
  if (duo?.ally && role === "Support") {
    const index = allies.indexOf(duo.ally);
    if (index >= 0) allies.splice(index, 1);
    allies.unshift(duo.ally);
  }
  const incoming = tagged(foes, "dive", "engage");
  const threats = incoming.length ? incoming : tagged(foes, "catch", "burst");
  const backline = foes.filter(x => !front.includes(x) && (has(x, "dps") || has(x, "poke") || has(x, "burst")));
  const magic = tagged(foes, "magic");
  const physical = tagged(friends, "physical");
  const autos = foes.filter(attackThreat);
  const melee = foes.filter(x => d.champions[x]?.stats.attackrange < 300);
  const controls = foes.filter(x => reducibleControl[x]);
  const allyAutos = friends.filter(attackThreat);
  const signals: Record<Trigger, string[]> = {
    dive: threats, tanks: front, magic, autos, melee, control: controls,
    setup, poke: tagged(foes, "poke"), autosAlly: allyAutos,
    armor: front.length ? front : physical.length >= 2 ? physical : [],
  };
  const trigger = signals[kit.trigger];
  const allySignal = kit.trigger === "autosAlly" || kit.trigger === "setup" ||
    (kit.trigger === "armor" && !front.length);
  const active = trigger.length && (kit.trigger !== "melee" || trigger.length >= 2) &&
    (kit.trigger !== "magic" || trigger.includes(lane ?? "") || trigger.length >= 2);
  const triggerWhy = active
    ? `${allySignal ? "Dengan" : "Lawan"} ${name(trigger)} · ${kit.benefit}`
    : "";
  const other = [lane, duo?.enemy].filter((x): x is string => !!x);
  const pokeLane = tagged(other, "poke");
  const allIn = other.filter(laneAllIn);
  let lanePlan = role === "Jungle"
    ? "Pilih laluan clear yang berakhir dekat lane yang boleh bantu kau contest."
    : "Tunggu matchup jelas sebelum paksa trade panjang.";
  if (other.length) {
    if (role === "Jungle") lanePlan = `Lawan ${name(other)}, semak sama ada lane berdekatan boleh bergerak dulu sebelum contest sungai.`;
    else if (allIn.length) lanePlan = `Lawan ${name(other)}, tunggu ${name(allIn)} guna skill untuk masuk sebelum kau panjangkan trade.`;
    else if (pokeLane.length) lanePlan = `Lawan ${name(other)}, biar ${name(pokeLane)} guna poke pada wave dulu. Ambil trade masa skill tu cooldown.`;
    else lanePlan = `Lawan ${name(other)}, ambil trade masa dia sibuk last-hit dan undur sebelum wave lawan berkumpul.`;
  }
  if (duo?.ally) lanePlan += has(duo.ally, "engage") || has(duo.ally, "catch")
    ? ` Susul bila CC ${name([duo.ally])} kena.` : ` Kekal dalam range ${name([duo.ally])} supaya korang boleh balas sama-sama.`;

  const canFront = has(id, "front") || kit.job === "bruiser" || kit.job === "anchor" ||
    (kit.job === "engage" && d.champions[id].tags.includes("Fighter")) ||
    ["Jax", "Camille", "Trundle", "Vi", "Kayn", "Gragas", "Sylas"].includes(id);
  const solo = friends.length === 4 && canFront && !friends.some(x => has(x, "front"));
  const protect = allies.length && threats.length && (has(id, "peel") || kit.job === "guard" ||
    (role === "Support" && has(id, "engage")));
  const exposed = threats.length > 0 && !cover.length;
  const ranged = ["marks", "poke", "control"].includes(kit.job);
  const focus = allies.length ? allies : friends;
  let job: Job = role === "Support" && id === "Seraphine" ? "guard" : kit.job;
  let why = "";
  if (protect) {
    job = "guard";
    why = `Kekal dekat ${name(allies)}. Simpan alat perlindungan atau CC untuk ${name(threats)} bila mereka masuk.`;
  } else if (solo) {
    job = "anchor";
    why = `Kau satu-satunya frontline. Tahan ruang untuk ${name(focus)}${threats.length ? " bila " + name(threats) + " masuk" : " sebelum mara"}.`;
  } else if (job === "guard") {
    why = focus.length ? `Ikut posisi ${name(focus)}. Biar dia mula trade dalam range bantuan kau.` : "Beri ruang kepada carry untuk trade dan simpan bantuan untuk serangan balas.";
  } else if (ranged && exposed) {
    why = `Jaga jarak dari ${name(threats)}. ${friends.length === 4 ? "Team kau kurang perlindungan." : "Setakat ni belum nampak siapa yang boleh peel."} Simpan jalan keluar sebelum commit.`;
  } else if (ranged && front.length) {
    why = `${cover.length ? "Main di belakang " + name(cover) + " dan tekan" : "Tekan"} ${name(front)} dari posisi selamat. Jangan lintas frontline untuk kejar carry.`;
  } else if (kit.job === "flank" || (kit.job === "side" && setup.length && threats.length)) {
    job = "flank";
    why = `${setup.length ? "Tunggu " + name(setup) + " buka fight" : "Tunggu lawan guna CC"} sebelum masuk dari sisi ke arah ${backline.length ? name(backline) : "carry lawan"}.`;
  } else if (kit.job === "engage" || kit.job === "catch") {
    why = `Cari peluang kunci ${backline.length ? name(backline) : "target yang terkeluar dari posisi"} bila ${focus.length ? name(focus) : "kawan"} cukup dekat untuk susul.`;
  } else if (setup.length) {
    why = `Tunggu ${name(setup)} buka peluang. Fokus ${backline.length ? name(backline) + " kalau mereka terdedah" : "target yang sama"} supaya damage team masuk serentak.`;
  } else if (friends.length || foes.length) {
    why = `Main sekitar ${focus.length ? name(focus) : "objektif"}${foes.length ? " dan pantau posisi " + name(threats.length ? threats : foes) : ""} sebelum commit.`;
  }
  const [title, pivot] = duties[job];
  const duty = exposed && ranged && job !== "guard" ? "Kite dan jaga jarak" : title;
  if (job === "guard" && solo) why += " Kau juga satu-satunya frontline. Jangan tinggalkan carry untuk kejar kill.";
  if (exposed && ranged && job !== "guard" && focus.length) why += ` Main dekat ${name(focus)} supaya korang boleh balas bersama.`;
  return { duty, why, pivot, kind: job, action: kit.action, lanePlan, triggerWhy, solo, exposed, front,
    magic, autos, controls, threats, cover, allyAutos, allIn, pokeLane, setup };
}
