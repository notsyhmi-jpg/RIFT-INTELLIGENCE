import React, { useState } from "react";
import type { Champion, Dataset, Profile } from "../data/types.ts";
import { plain, priorities, roles } from "../data/types.ts";
import { damage, deep } from "../data/intelligence.ts";
import { InventoryComparison } from "./InventoryComparison.tsx";
import { build } from "../core/build.ts";
import { runePlan } from "../core/runes.ts";
import { runeEffect } from "../core/runeEffects.ts";
import { matchup } from "../core/draft.ts";
import { calculate } from "../core/scaling.ts";
import { defaults, gain, componentValue, itemStats } from "../core/math.ts";
import type { Conditions } from "../core/math.ts";
import { togglePriority } from "../core/profile.ts";
import { Icon, SpriteIcon } from "./Icons.tsx";
export type PanelProps = {
  d: Dataset;
  p: Profile;
  setP: (p: Profile) => void;
  local: string;
};
const targets = {
  Squishy: [1700, 55, 35],
  Bruiser: [2400, 85, 55],
  Tank: [4500, 180, 100],
};
const fmt = (v: number) =>
  v.toLocaleString("ms-MY", { maximumFractionDigits: 2 });
const settPivot: Record<string, { other: string; when: string }> = {
  "6631": { other: "3153", when: "kalau game banyak duel di side lane, lawan beli HP dan kau boleh sambung auto selepas Q." },
  "3153": { other: "6631", when: "kalau fight objektif jadi penentu dan team perlukan slow kawasan untuk susul engage atau lindungi carry." },
  "3111": { other: "3047", when: "kalau damage yang paling banyak kau terima datang daripada auto dan kau masih boleh guna E atau W selepas CC." },
  "3047": { other: "3111", when: "kalau stun atau root kerap halang E atau W masa teamfight, terutama bila magic damage juga tinggi." },
};
const pending: Record<string, string> = {
  TwistedFate:
    "Gold daripada Loaded Dice, DPS build AD penuh dan gabungan semua proc Energized.",
  Sett: "Regen passive sepanjang trade, timing tumbukan kanan, decay shield W dan collision radius R.",
  Viktor:
    "Jumlah shield Q untuk semua level, path storm dan jumlah tick R yang betul-betul kena.",
  Jhin: "DPS merentas beberapa magazine dengan timing reload, reset auto dan pertukaran target.",
  MissFortune:
    "Rotation Love Tap berbilang target, masa bergerak selepas bounce dan channel R yang terputus.",
  Xayah:
    "Lebih daripada lima feather, arah target bergerak dan berapa feather yang betul-betul kena.",
};
function Compare({
  d,
  c,
  selected,
  alternative,
  owned, page, otherPage,
}: {
  d: Dataset;
  c: Champion;
  selected: string;
  alternative?: string;
  owned: string[];
  page: ReturnType<typeof runePlan>;
  otherPage: ReturnType<typeof runePlan>;
}) {
  const [a, set] = useState({ ...defaults });
  const [proc, setProc] = useState(false);
  const [tryOther, setTryOther] = useState(false);
  const [keystoneActive, setActive] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [legendStacks, setLegend] = useState(0);
  const [healthPercent, setHealthPercent] = useState(100);
  const [overgrowthUnits, setUnits] = useState(0);
  const testedPage = tryOther && otherPage ? otherPage : page;
  const itemIds = [...owned, selected, alternative];
  const setup = { ...a, maxRetribution: a.maxRetribution && itemIds.includes("2501") };
  const context = { owned: owned.map(id => d.items[id]), page: testedPage, keystoneActive,
    minutes, legendStacks, healthPercent, overgrowthUnits };
  const simulate = (id?: string, runes = testedPage) => calculate(d.version, c, id ? d.items[id] : undefined,
    setup, proc, { ...context, page: runes });
  const base = simulate(), left = simulate(selected), right = alternative ? simulate(alternative) : null;
  const recommendedRunes = simulate(selected, page);
  const alternativeRunes = otherPage ? simulate(selected, otherPage) : null;
  if (!base || !left) return <p>Kiraan ni belum disemak untuk patch ni.</p>;
  function field(
    key: keyof Conditions,
    label: string,
    min: number,
    max: number,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          min={min}
          max={max}
          value={Number(a[key])}
          onChange={(e) => {
            let v = Math.max(
              min,
              Math.min(max, Math.floor(Number(e.target.value))),
            );
            if (!Number.isFinite(v)) v = min;
            set((prev) => {
              const next = { ...prev, [key]: v };
              next.currentHP = Math.min(next.currentHP, next.targetHP);
              return next;
            });
          }}
        />
      </label>
    );
  }
  const rows = [
    ...new Set([...Object.keys(left), ...Object.keys(right ?? {})]),
  ].sort(
    (x, y) =>
      Number(base[y] !== left[y] || (right && base[y] !== right[y])) -
      Number(base[x] !== left[x] || (right && base[x] !== right[x])),
  );
  const skill: Record<string, string> = {
    TwistedFate: "W · Gold Card · lepas MR",
    Sett: "W · tengah, true damage",
    Viktor: "E · laser · lepas MR",
    Jhin: "Peluru keempat · crit + missing HP · lepas armor",
    MissFortune: "R · satu wave biasa · lepas armor",
    Xayah: "E · " + a.feathers + " feather kena · lepas armor",
  };
  const metric = skill[c.id];
  const tradeRows = [
    metric,
    ...(c.id === "Sett" ? ["W · shield awal"] : []),
    "Maximum HP",
    "MS kekal · lepas soft cap",
    c.spells[deep[c.id].spell].name + " · cooldown (s)",
    "Armor",
    "Magic Resistance",
  ];
  const differences = right
    ? tradeRows.filter((k) => Math.abs(left[k] - right[k]) > 0.001).slice(0, 3)
    : [];
  return (
    <>
      <h4>Kesan pada {c.name}</h4>
      <p><b>Sebelum beli slot {owned.length + 1}</b> · {owned.map(key => d.items[key].name).join(" + ") || "Belum ada item siap"}.
        {" "}Dua-dua pilihan guna inventori ni dan {testedPage?.first[0].name ?? "tiada rune"}. Starter tak termasuk.</p>
      <p>
        Level {a.level}, rank {c.id === "MissFortune" ? a.ultRank : a.rank}.{" "}
        {metric} berubah daripada {fmt(base[metric])} kepada{" "}
        <b>{fmt(left[metric])}</b>
        {c.id === "Sett"
          ? " pada " + a.grit + "% had Grit"
          : c.id === "Jhin"
            ? " pada " + a.currentHP + "/" + a.targetHP + " HP target"
            : ""}
        . Target ada {a.armor} armor dan {a.mr} MR.
      </p>
      {c.id === "Sett" && <p>Shield awal W · sebelum beli <b>{fmt(base["W · shield awal"])}</b>, dengan {d.items[selected].name} <b>{fmt(left["W · shield awal"])}</b>{right && alternative && <> dan dengan {d.items[alternative].name} <b>{fmt(right["W · shield awal"])}</b></>}. Grit diisi {a.grit}% untuk semua pilihan.</p>}
      {right && alternative && differences.length > 0 && (
        <p>
          Kalau pilih {d.items[selected].name} berbanding{" "}
          {d.items[alternative].name}, beza pada setup ni ialah{" "}
          {differences
            .map(
              (k) =>
                (left[k] > right[k] ? "+" : "") +
                fmt(left[k] - right[k]) +
                " " +
                k,
            )
            .join(", ")}
          .
        </p>
      )}
      {itemIds.includes("2501") && (
        <p>Bloodmail guna semua bonus HP dalam setup ni. Retribution {a.maxRetribution ? "maksimum." : "tak aktif."}</p>
      )}
      {page && otherPage && recommendedRunes && alternativeRunes && (
        <details className="calc" id="compare-rune-pages">
          <summary>Banding rune · {page.first[0].name} atau {otherPage.first[0].name}?</summary>
          <p><b>Pilihan untuk draft ni · {page.first[0].name}.</b> {page.tactics.find(t => t.chosen)?.why ?? page.why}</p>
          <p><b>Bila pilih {otherPage.first[0].name}?</b> {page.tactics.find(t => t.rune === otherPage.first[0].name)?.why ?? otherPage.why}</p>
          <p>Dua-dua page diuji dengan {d.items[selected].name} dan item sebelumnya. Banding damage, shield dan gerakan ikut apa yang kau perlukan dalam fight.</p>
          <label><input type="checkbox" checked={keystoneActive} onChange={e => setActive(e.target.checked)} /> Uji bila keystone proc atau cukup stack</label>
          <div className="scrollTable"><table><thead><tr><th>Ukuran</th><th>{page.first[0].name}</th><th>{otherPage.first[0].name}</th></tr></thead>
            <tbody>{[...new Set([...tradeRows, "Total AD", "AP", "Ability Haste", "Attack Speed · asas + stat",
              ...Object.keys(recommendedRunes).filter(k => k.startsWith("Rune ·")),
              ...Object.keys(alternativeRunes).filter(k => k.startsWith("Rune ·"))])].filter(k =>
                k === metric || recommendedRunes[k] !== alternativeRunes[k]).map(k =>
                <tr key={k}><td>{k}</td><td>{recommendedRunes[k] === undefined ? "–" : fmt(recommendedRunes[k])}</td><td>{alternativeRunes[k] === undefined ? "–" : fmt(alternativeRunes[k])}</td></tr>)}</tbody>
          </table></div>
          <p>{Math.abs(recommendedRunes[metric] - alternativeRunes[metric]) < 0.01
            ? "Untuk skill yang dipilih, damage dua-dua page sama pada setup ni."
            : (recommendedRunes[metric] > alternativeRunes[metric] ? page.first[0].name : otherPage.first[0].name) +
              " beri " + fmt(Math.abs(recommendedRunes[metric] - alternativeRunes[metric])) + " lebih damage untuk " + metric + "."}
            {" "}Pilihan draft turut ambil kira peluang nak proc, jarak selamat dan panjang fight.</p>
          <p>Press the Attack aktif tambah 8% pada physical dan magic damage susulan. Dark Harvest guna 0 soul. Comet guna jarak minimum. Proc damage, heal dan MS ditunjuk berasingan. Stack penuh tak semestinya sempat dicapai.</p>
          <label>Rune untuk banding item <select value={tryOther ? "other" : "recommended"} onChange={e => setTryOther(e.target.value === "other")}>
            <option value="recommended">{page.first[0].name} · pilihan draft</option><option value="other">{otherPage.first[0].name} · alternatif</option>
          </select></label>
          <small>{testedPage && [...testedPage.first, ...testedPage.second].map(x => x.name).join(" · ")} · {testedPage?.shards.join(" · ")}</small>
        </details>
      )}
      <details className="calc">
        <summary>Banding stat & kiraan skill</summary>
        <p>
          Stat item sebelum slot ni, shard dan rune yang disokong masuk automatik. Isi bonus manual hanya untuk stat tambahan di luar inventori.
        </p>
        <label>Minit game (Gathering Storm) <input type="number" min="0" max="120" value={minutes}
          onChange={e => setMinutes(Math.max(0, Math.min(120, Math.floor(Number(e.target.value) || 0))))} /></label>
        <label>Stack Legend: Alacrity <input type="number" min="0" max="10" value={legendStacks}
          onChange={e => setLegend(Math.max(0, Math.min(10, Math.floor(Number(e.target.value) || 0))))} /></label>
        <label>Unit untuk Overgrowth <input type="number" min="0" max="2000" value={overgrowthUnits}
          onChange={e => setUnits(Math.max(0, Math.min(2000, Math.floor(Number(e.target.value) || 0))))} /></label>
        <label>HP sendiri (%) untuk rune <input type="number" min="1" max="100" disabled={setup.maxRetribution}
          value={setup.maxRetribution ? 1 : healthPercent}
          onChange={e => setHealthPercent(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} /></label>
        <div className="seg">
          {Object.entries(targets).map(([label, [targetHP, armor, mr]]) => (
            <button
              key={label}
              className={
                a.targetHP === targetHP && a.armor === armor && a.mr === mr
                  ? "on"
                  : ""
              }
              onClick={() =>
                set({ ...a, targetHP, currentHP: targetHP, armor, mr })
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="fields">
          {field("level", "Level", 1, 18)}
          {field("rank", "Rank Q/W/E", 1, 5)}
          {field("ultRank", "Rank R", 1, 3)}
          {field("targetHP", "HP maks target", 1, 15000)}
          {field("currentHP", "HP semasa target", 0, a.targetHP)}
          {field("armor", "Armor target", -100, 800)}
          {field("mr", "MR target", -100, 800)}
          {field("bonusAD", "Bonus AD asal", 0, 800)}
          {field("ap", "AP asal", 0, 1600)}
          {field("haste", "Haste asal", 0, 300)}
          {field("hp", "Bonus HP lain", 0, 6000)}
          {field("bonusAS", "Bonus AS asal (%)", 0, 300)}
          {field("crit", "Crit asal (%)", 0, 100)}
          {c.id === "Sett" && field("grit", "Had Grit terisi (%)", 0, 100)}
          {c.id === "Xayah" && field("feathers", "Feather kena", 1, 5)}
        </div>
        {itemIds.includes("2501") && (
          <label>
            <input type="checkbox" checked={a.maxRetribution}
              onChange={e => set({ ...a, maxRetribution: e.target.checked })} />{" "}
            Uji Retribution pada bonus maksimum
          </label>
        )}
        {c.id === "Viktor" && (
          <label>
            <input
              type="checkbox"
              checked={a.evolved}
              onChange={(e) => set({ ...a, evolved: e.target.checked })}
            />{" "}
            E dah evolve dan letupan kedua kena
          </label>
        )}
        {itemIds.includes("3094") && (
          <label>
            <input
              type="checkbox"
              checked={a.energized}
              onChange={(e) => set({ ...a, energized: e.target.checked })}
            />{" "}
            Energized dah penuh dan satu auto kena
          </label>
        )}
        {itemIds.includes("3100") && (
          <label>
            <input
              type="checkbox"
              checked={proc}
              onChange={(e) => setProc(e.target.checked)}
            />{" "}
            Spellblade ready, cast skill dan auto kena dalam 10 saat
          </label>
        )}
        <p>
          Target hipotesis, satu champion. MS kekal tanpa slow atau buff
          sementara. Stack item mula kosong. Proc lain, debuff, heal selepas takedown dan DoT belum dikira. Revitalize guna shield power dan bonus tooltip bila HP sendiri bawah 40%. Retribution maksimum menguji keadaan HP rendah untuk kedua-dua item.{" "}
          {c.id === "MissFortune"
            ? "R penuh andaikan semua wave kena sepanjang 3 saat."
            : ""}
        </p>
        {["MissFortune", "Xayah"].includes(c.id) && (
          <p>
            Ujian DPS auto selama 4 saat pada satu target. Hit pertama pada saat
            0, hit tepat pada saat 4 dikecualikan. W dimatikan, tiada cast,
            on-hit atau pertukaran target. Love Tap dianggap dah digunakan. Crit
            guna purata jangka panjang.
          </p>
        )}
        <div className="scrollTable">
          <table>
            <thead>
              <tr>
                <th>Ukuran</th>
                <th>Asal</th>
                <th>{d.items[selected].name}</th>
                {right && <th>{d.items[alternative!].name}</th>}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Kos beli slot ni (gold)</td>
                <td>0</td>
                <td>{d.items[selected].gold.total}</td>
                {right && <td>{d.items[alternative!].gold.total}</td>}
              </tr>
              {rows.map((k) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{base[k] === undefined ? "–" : fmt(base[k])}</td>
                  <td>{left[k] === undefined ? "–" : fmt(left[k])}</td>
                  {right && (
                    <td>{right[k] === undefined ? "–" : fmt(right[k])}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Beza max HP bila beli {d.items[selected].name} ialah{" "}
          {fmt(gain(base["Maximum HP"], left["Maximum HP"]) ?? 0)}%. Nilai
          Effective HP asingkan serangan physical dan magic.
        </p>
      </details>
    </>
  );
}
export function BuildPanel({ d, p, setP, local }: PanelProps) {
  const id = p.picks[roles.indexOf(p.role)],
    c = id ? d.champions[id] : null;
  const [focus, setFocus] = useState(0),
    [altId, setAlt] = useState(""),
    [preview, setPreview] = useState<string | null>(null);
  if (!id || !c)
    return (
      <p className="empty">
        Pilih champion untuk slot {p.role} team kau untuk tengok pilihan item dan rune.
      </p>
    );
  const prefs = p.priorities[id] ?? [],
    foes = p.picks.slice(5).filter((x): x is string => !!x),
    lane = p.picks[5 + roles.indexOf(p.role)],
    friends = p.picks.slice(0, 5).filter((x): x is string => !!x && x !== id);
  const partnerSlot = p.role === "ADC" ? roles.indexOf("Support")
    : p.role === "Support" ? roles.indexOf("ADC") : -1;
  const duo = partnerSlot >= 0 ? { ally: p.picks[partnerSlot], enemy: p.picks[5 + partnerSlot] } : undefined;
  const draft = JSON.stringify([d.version, p.role, p.picks, prefs]);
  const purchases = p.purchases?.draft === draft ? p.purchases.slots : {};
  const b = build(d, id, prefs, foes, lane, friends, p.role, duo, purchases),
    r = runePlan(
      d,
      id,
      prefs,
      foes,
      lane,
      p.role,
      b?.slots.map((s) => s.choice.id),
      friends,
      duo,
    ),
    otherPage = r?.alt ? runePlan(d, id, prefs, foes, lane, p.role, b?.slots.map(s => s.choice.id), friends, duo, true) : null,
    idx = Math.min(focus, (b?.slots.length ?? 1) - 1),
    slot = b?.slots[idx];
  const alternativeFor = (index: number) => {
    const options = b?.slots[index]?.alternatives;
    if (!options?.length) return;
    const selected = index === idx && altId ? options.find(x => x.id === altId) : undefined;
    const preferred = b?.settComparison?.slot === index ? b.settComparison.other : undefined;
    return selected ?? preferred ?? options[0];
  };
  const alt = alternativeFor(idx);
  const previewOpen = preview === draft + ":" + idx;
  const pivot = id === "Sett" && slot && idx < 2 ? settPivot[slot.choice.id] : undefined;
  function closePreview() {
    setPreview(null);
    document.querySelector<HTMLButtonElement>(".altItem[aria-expanded=true]")?.focus();
  }
  function applyAlternative() {
    if (!slot || !alt) return;
    setP({ ...p, purchases: { draft, slots: { ...purchases, [slot.group]: alt.id } } });
    setAlt("");
    setPreview(null);
  }
  const job = b?.job;
  const fight = b?.fight && b.fight.duty !== "Pelan asas ikut kit" ? b.fight : job;
  const familiarity = p.pool.find(entry => entry.role === p.role && entry.id === id)?.mastery;
  const fightItems = b?.fight?.ids ?? [];
  const fightIndex = b?.slots.findIndex(s => fightItems.includes(s.choice.id)) ?? -1;
  const fightSlot = b?.slots[fightIndex];
  const fightAlternative = fightSlot?.alternatives.find(a => !fightItems.includes(a.id));
  const icon = (item: string, size = 32) => (
    <SpriteIcon
      image={d.items[item].image}
      version={d.version}
      localVersion={local}
      size={size}
    />
  );
  return (
    <div className="stack">
      <div className="row">
        <SpriteIcon
          image={c.image}
          version={d.version}
          localVersion={local}
          size={46}
        />
        <div>
          <small>
            {p.role} · {damage(id)}
          </small>
          <h3>{c.name}</h3>
        </div>
      </div>
      {b && <div>
        <h4>Build untuk draft kau</h4>
        <small>{foes.length || friends.length
          ? "Ikut pick team kau dan musuh setakat ni."
          : "Ikut kit champion dulu. Build ikut berubah bila kau tambah pick."}
          {prefs.length > 0 && " Playstyle aktif · " + prefs.join(", ")}</small>
      </div>}
      {job && fight && <section className="inset" aria-label="Tugas teamfight">
        <small>Tugas kau sebagai {c.name}{friends.length + foes.length < 9 ? " · draft separa" : ""}</small>
        <h4>{fight.duty}</h4>
        <p><b>{p.role === "Jungle" ? "Awal game" : "Lane"}</b> · {job.lanePlan}</p>
        <p><b>Teamfight</b> · {fight.why} {fight === job || !r || familiarity !== "Main Champion" ? job.action : ""}</p>
        {fightSlot && <p><b>{d.items[fightSlot.choice.id].name}</b> · {fightSlot.reasons.at(-1) ?? fightSlot.choice.why}</p>}
        {fightAlternative && <details>
          <summary>Banding dengan {d.items[fightAlternative.id].name}</summary>
          <p>{fightAlternative.why}</p>
          <button className="link" onClick={() => {
            setFocus(fightIndex);
            setAlt(fightAlternative.id);
            document.getElementById("build-item-detail")?.scrollIntoView({ block: "start" });
          }}>Banding harga dan stat</button>
        </details>}
        <p><b>Bila patut ubah?</b> {fight.pivot}</p>
      </section>}
      {r && (
        <>
          <div className="inset">
            <div className="row">
              <img
                width="44"
                height="44"
                alt=""
                src={
                  (local === d.version
                    ? "/riot/" + local + "/"
                    : "https://ddragon.leagueoflegends.com/cdn/img/") +
                  r.first[0].icon
                }
              />
              <div>
                <small>
                  {r.primary.name} + {r.secondary.name}
                </small>
                <h3>{r.first[0].name}</h3>
              </div>
            </div>
            <p>{r.why}</p>
            {r.tactics.filter(t => t.phase !== "Teamfight" || !t.chosen).map(t => (
              <p key={t.phase}><b>{t.phase}{!t.chosen && t.rune ? " cenderung ke " + t.rune : ""}</b> · {t.why}</p>
            ))}
            <p><b>{r.second.map(x => x.name).join(" + ")}</b></p>
            <p>{r.secondaryWhy}</p>
            {otherPage && <button className="link" onClick={() => {
              const panel = document.getElementById("compare-rune-pages") as HTMLDetailsElement | null;
              if (panel) { panel.open = true; panel.scrollIntoView({ block: "start" }); }
            }}>Banding {r.first[0].name} dengan {otherPage.first[0].name} pada build ni</button>}
          </div>
          <details>
            <summary>Rune page penuh & summoner spells</summary>
            <p>
              {r.first
                .map((x) => x.name)
                .join(" · ")}
            </p>
            <small>Stat shards</small>
            <p>{r.shards.join(" / ")}</p>
            {r.alt && (
              <details>
                <summary>Kalau ambil {r.alt.name}?</summary>
                <p>{r.tactics.find(t => !t.chosen && t.rune === r.alt?.name)?.why} {r.altWhy}</p>
              </details>
            )}
            <details>
              <summary>Kalau keystone proc</summary>
              <p>
                {runeEffect(
                  r.first[0].key,
                  c.stats.attackrange >= 300,
                  c.stats.movespeed,
                )}
              </p>
            </details>
            <div className="row">
              {r.spells.map((s) => (
                <span className="row" key={s.id}>
                  <SpriteIcon
                    image={s.image}
                    version={d.version}
                    localVersion={local}
                    size={26}
                  />
                  {s.name}
                </span>
              ))}
            </div>
            <p>
              {r.sumWhy}
              {r.other
                ? " Alternatif untuk slot kedua: " + r.other.name + "."
                : ""}
            </p>
          </details>
        </>
      )}
      {!b ? (
        <p>Build {c.name} belum disemak untuk patch ni. Pilih patch yang dah disemak dalam Data.</p>
      ) : (
        <>
          <div className="between">
            <h4>Turutan beli item</h4>
            <small>{friends.length + foes.length + 1}/10 pick</small>
          </div>
          {b.start && (
            <div className="row">
              {icon(b.start)}
              <span>
                Mula dengan <b>{d.items[b.start].name}</b> ·{" "}
                {d.items[b.start].gold.total}g
              </span>
            </div>
          )}
          {b.notes.filter(note => note !== fightSlot?.reasons.at(-1)).map(note => <p key={note}>{note}</p>)}
          <div className="buildSteps">
            {b.slots.map((s, i) => {
              const other = alternativeFor(i);
              const open = previewOpen && idx === i;
              const title = other && `Alternatif untuk ${d.items[s.choice.id].name} · ${d.items[other.id].name}`;
              return (
                <div className="buildStep" key={s.group}>
                  <button
                    className="mainItem"
                    aria-pressed={idx === i}
                    onClick={() => {
                      setPreview(null);
                      setFocus(i);
                      setAlt("");
                    }}
                  >
                    {icon(s.choice.id, 36)}
                    <span>{i + 1}. {d.items[s.choice.id].name} · {d.items[s.choice.id].gold.total}g</span>
                  </button>
                  {other && (
                    <button className="altItem" title={title} aria-label={title}
                      aria-expanded={open} aria-controls={open ? "item-preview" : undefined}
                      onClick={() => {
                        setFocus(i);
                        setAlt(other.id);
                        setPreview(open ? null : draft + ":" + i);
                      }}>
                      {icon(other.id, 21)}
                      <Icon name="swap" size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {previewOpen && slot && alt && (
            <section className="inset itemPreview" id="item-preview" aria-label="Pilihan item"
              key={idx} onKeyDown={e => {
                if (e.key === "Escape") closePreview();
              }}>
              <div className="between">
                <h4>Alternatif untuk {d.items[slot.choice.id].name}</h4>
                <button className="link" aria-label="Tutup alternatif" onClick={closePreview}>
                  <Icon name="cross" />
                </button>
              </div>
              <div className="row">
                {icon(alt.id, 30)}
                <select autoFocus aria-label="Pilih item alternatif" value={alt.id} onChange={e => setAlt(e.target.value)}>
                  {slot.alternatives.map(x => (
                    <option key={x.id} value={x.id}>{d.items[x.id].name} · {d.items[x.id].gold.total}g</option>
                  ))}
                </select>
              </div>
              <p>{b.settComparison?.slot === idx && b.settComparison.other.id === alt.id
                ? b.settComparison.switchWhen
                : pivot?.other === alt.id ? `Pilih ${d.items[alt.id].name} ${pivot.when}` : alt.why}</p>
              <div className="row">
                <button onClick={applyAlternative}>Guna {d.items[alt.id].name}</button>
                <button className="link" onClick={() => {
                  document.querySelector<HTMLSelectElement>("#build-item-detail select")?.focus();
                }}>Banding stat</button>
              </div>
            </section>
          )}
          <div className="draftReasons">
            <h4>Kenapa beli ikut turutan ni?</h4>
            <ul>
              {b.slots.slice(0, 3).map(({ choice, reasons, alternatives }, i) => {
                const pivot = id === "Sett" && i < 2 ? settPivot[choice.id] : undefined;
                return (
                  <li key={choice.id}>
                    <b>{d.items[choice.id].name}</b> · {id === "Sett" ? (reasons.join(" ") || choice.why) : [choice.why, reasons.at(-1)].filter(Boolean).join(" ")}
                    {pivot && alternatives.some(a => a.id === pivot.other) && (
                      <div>Pilih <b>{d.items[pivot.other].name}</b> {pivot.when}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          {b.settComparison && (
            <article className="inset">
              <small>Keputusan slot {b.settComparison.slot + 1} · Bloodmail atau Dead Man’s?</small>
              <h4>Dahulukan {d.items[b.settComparison.choice.id].name}</h4>
              <p>{b.settComparison.why}</p>
              <p>Dengan {fmt(b.settComparison.priorHP)} bonus HP daripada item yang kau dah beli,
                Bloodmail beri {fmt(b.settComparison.fullHealthAD)} AD pada HP penuh daripada setup item sahaja. Kiraan di bawah turut ambil kira rune.
                Dead Man’s beri {itemStats(d.items["3742"]).Armor} armor dan Movement Speed.</p>
              <p><b>Bila patut tukar?</b> {b.settComparison.switchWhen}</p>
              <button className="link" onClick={() => {
                setFocus(b.settComparison!.slot);
                setAlt(b.settComparison!.other.id);
                document.getElementById("build-item-detail")?.scrollIntoView({ block: "start" });
              }}>Banding stat kedua-dua item</button>
            </article>
          )}
          <details>
            <summary>Ubah playstyle kau</summary>
            <div>
              <div className="between">
                <h4>Fokus kau untuk {c.name}</h4>
                <button
                  className="link"
                  onClick={() =>
                    setP({ ...p, priorities: { ...p.priorities, [id]: [] } })
                  }
                >
                  Reset
                </button>
              </div>
              <small>
                {prefs.length}/3 dipilih ·{" "}
                {prefs.length
                  ? "Disimpan untuk " + c.name
                  : "Ikut draft"}
              </small>
              <div className="chips">
                {priorities.map((x) => (
                  <button
                    key={x}
                    aria-pressed={prefs.includes(x)}
                    disabled={!prefs.includes(x) && prefs.length === 3}
                    onClick={() => setP(togglePriority(p, id, x))}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </div>
            {prefs.includes("Attack Speed") && id === "Jhin" && (
              <p>
                Whisper tukar sebahagian Attack Speed jadi AD dan movement speed masa
                crit. Tengok beza kedua-dua stat tu dalam kiraan. Reload kekal 2.5
                saat.
              </p>
            )}
            {prefs.includes("Attack Speed") && id === "Viktor" && (
              <p>
                Attack Speed bantu selit auto Q. Untuk poke E dari jauh, AP dan haste
                biasanya bagi lebih banyak nilai.
              </p>
            )}
            {prefs.includes("Health") && id === "Sett" && (
              <p>
                Setiap 100 HP tambahan buka ruang untuk 50 Grit lagi. Shield tambahan
                tu perlukan Grit diisi dulu.
              </p>
            )}
          </details>
          {slot && (
            <article className="inset" id="build-item-detail">
              <small>
                {idx === 0
                  ? "Core pertama"
                  : idx === 1
                    ? "Boots"
                    : "Pilihan slot " + (idx + 1)}
              </small>
              <h3>
                {d.items[slot.choice.id].name}{" "}
                <em>{d.items[slot.choice.id].gold.total}g</em>
              </h3>
              <p>{slot.choice.why}</p>
              {slot.reasons.map(reason => <p key={reason}>{reason}</p>)}
              <small>
                {slot.fit.length
                  ? "Kena dengan pilihan kau · " + slot.fit.join(" + ")
                  : "Pilihan ikut kit dan matchup."}
              </small>
              <p>
                Stat asas bernilai lebih kurang{" "}
                {fmt(componentValue(d.items[slot.choice.id], d.items))}g ikut
                harga komponen satu stat. Kiraan ni cuma ambil stat yang ada harga komponen sebagai rujukan.
              </p>
              <details>
                <summary>Stat & passive rasmi · English</summary>
                <p lang="en">{plain(d.items[slot.choice.id].description)}</p>
              </details>
              {alt && (
                <>
                  <label>
                    Alternatif
                    <select
                      value={alt.id}
                      onChange={(e) => setAlt(e.target.value)}
                    >
                      {slot.alternatives.map((x) => (
                        <option key={x.id} value={x.id}>
                          {d.items[x.id].name} · {d.items[x.id].gold.total}g
                        </option>
                      ))}
                    </select>
                  </label>
                  <p><b>Bila pilih {d.items[alt.id].name}?</b> {alt.why}</p>
                  <details>
                    <summary>Stat & passive alternatif · English</summary>
                    <p lang="en">{plain(d.items[alt.id].description)}</p>
                  </details>
                  <button onClick={applyAlternative}>Guna {d.items[alt.id].name} dalam turutan beli</button>
                </>
              )}
              {Object.keys(purchases).length > 0 && <button className="link" onClick={() => setP({ ...p, purchases: undefined })}>Kembali ke turutan cadangan</button>}
              {r ? <Compare
                d={d}
                c={c}
                selected={slot.choice.id}
                alternative={alt?.id}
                owned={b.slots.slice(0, idx).map(s => s.choice.id)} page={r} otherPage={otherPage}
              /> : <InventoryComparison d={d} selected={slot.choice.id} alternative={alt?.id}
                owned={b.slots.slice(0, idx).map(s => s.choice.id)} />}
            </article>
          )}
          <small>
            Kau boleh ubah turutan beli ikut keadaan game.
            Kalau role quest perlukan slot sendiri, utamakan quest dan tangguh
            item terakhir.
          </small>
        </>
      )}
      <details>
        <summary>Kit & panduan matchup</summary>
        <p>
          {deep[id]?.kit ?? job?.action ?? "Kit champion ni belum disemak."}
        </p>
        {foes.length > 0 && id !== "Sett" && (
          <p>{matchup(id, foes, friends, lane, d.champions)[0]}</p>
        )}
        {deep[id] && <p>{deep[id].directions}</p>}
        {pending[id] && (
          <details>
            <summary>Kiraan yang belum disemak</summary>
            <p>{pending[id]}</p>
          </details>
        )}
      </details>
    </div>
  );
}
