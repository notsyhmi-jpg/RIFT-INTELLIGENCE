import React, { useState } from "react";
import type { Champion, Dataset, Profile } from "../data/types.ts";
import { plain, priorities, roles } from "../data/types.ts";
import { damage, deep } from "../data/intelligence.ts";
import { build } from "../core/build.ts";
import { runePlan } from "../core/runes.ts";
import { runeEffect } from "../core/runeEffects.ts";
import { matchup } from "../core/draft.ts";
import { basic, basicDuty } from "../core/basic.ts";
import { calculate } from "../core/scaling.ts";
import { defaults, gain, componentValue, itemStats } from "../core/math.ts";
import type { Conditions } from "../core/math.ts";
import { togglePriority } from "../core/profile.ts";
import { SpriteIcon } from "./Icons.tsx";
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
    "Feather melebihi lima, sudut pergerakan target dan peluang sebenar setiap feather kena.",
};
function Compare({
  d,
  c,
  selected,
  alternative,
  priorItemHP = 0,
}: {
  d: Dataset;
  c: Champion;
  selected: string;
  alternative?: string;
  priorItemHP?: number;
}) {
  const [a, set] = useState({ ...defaults });
  const [proc, setProc] = useState(false);
  const setup = { ...a, hp: priorItemHP + a.hp };
  const base = calculate(d.version, c, undefined, setup),
    left = calculate(d.version, c, d.items[selected], setup, proc),
    right = alternative
      ? calculate(d.version, c, d.items[alternative], setup, proc)
      : null;
  if (!base || !left) return <p>Pengiraan belum disahkan untuk patch ni.</p>;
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
      {[selected, alternative].includes("2501") && (
        <p>Kiraan skill guna {setup.hp} bonus HP asal dan {a.maxRetribution ? "Retribution maksimum (+10% jumlah AD)" : "HP Sett penuh (Retribution 0%)"}. Ubah andaian di bawah.</p>
      )}
      <details className="calc">
        <summary>Banding stat & kiraan skill</summary>
        <p>
          Satu pembelian atas stat asal yang sama. {priorItemHP
            ? `Kedua-dua pilihan bermula dengan ${priorItemHP} bonus HP daripada item siap sebelumnya. Bonus stat lain dan rune bermula pada sifar.`
            : "Item sedia ada dan rune dianggap kosong."} Masukkan bonus stat tambahan kalau nak uji setup
          lain. Setiap skill diuji berasingan pada rank pilihan.
        </p>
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
          {field("hp", priorItemHP ? "Bonus HP lain" : "Bonus HP asal", 0, 6000)}
          {field("bonusAS", "Bonus AS asal (%)", 0, 300)}
          {field("crit", "Crit asal (%)", 0, 100)}
          {c.id === "Sett" && field("grit", "Had Grit terisi (%)", 0, 100)}
          {c.id === "Xayah" && field("feathers", "Feather kena", 1, 5)}
        </div>
        {[selected, alternative].includes("2501") && (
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
        {[selected, alternative].includes("3094") && (
          <label>
            <input
              type="checkbox"
              checked={a.energized}
              onChange={(e) => set({ ...a, energized: e.target.checked })}
            />{" "}
            Energized dah penuh dan satu auto kena
          </label>
        )}
        {[selected, alternative].includes("3100") && (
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
          sementara. Stack item mula kosong. Proc item lain, rune, debuff dan
          damage berterusan belum dikira.{" "}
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
                <td>Harga (gold)</td>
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
          Perubahan maximum HP dengan {d.items[selected].name} ialah{" "}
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
    [altId, setAlt] = useState("");
  if (!id || !c)
    return (
      <p className="empty">
        Pilih champion untuk slot {p.role} team kau untuk tengok cadangan item dan rune yang tersedia.
      </p>
    );
  const prefs = p.priorities[id] ?? [],
    foes = p.picks.slice(5).filter((x): x is string => !!x),
    lane = p.picks[5 + roles.indexOf(p.role)],
    friends = p.picks.slice(0, 5).filter((x): x is string => !!x && x !== id);
  const partnerSlot = p.role === "ADC" ? roles.indexOf("Support")
    : p.role === "Support" ? roles.indexOf("ADC") : -1;
  const duo = partnerSlot >= 0 ? { ally: p.picks[partnerSlot], enemy: p.picks[5 + partnerSlot] } : undefined;
  const b = build(d, id, prefs, foes, lane, friends, p.role, duo),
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
    idx = Math.min(focus, (b?.slots.length ?? 1) - 1),
    slot = b?.slots[idx];
  const alt =
    slot?.alternatives.find((x) => x.id === altId) ??
    (b?.settComparison?.slot === idx ? b.settComparison.other : slot?.alternatives[0]);
  const scout = basic(d, id, p.role, foes);
  const fight = b?.fight ?? basicDuty(d, id, p.role, friends, foes);
  const fightItems = b?.fight?.ids ?? [];
  const fightSlot = fightItems.map(key => b?.slots.find(s => s.choice.id === key)).find(Boolean);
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
        <h4>Cadangan automatik</h4>
        <small>{foes.length || friends.length
          ? "Ikut pick team kau dan musuh setakat ni."
          : "Ikut kit champion dulu. Cadangan dikemas kini bila kau tambah pick."}
          {prefs.length > 0 && " Playstyle aktif · " + prefs.join(", ")}</small>
      </div>}
      <section className="inset" aria-label="Tugas teamfight">
        <small>Tugas teamfight{friends.length + foes.length < 9 ? " · draft separa" : ""}</small>
        <h4>{fight.duty}</h4>
        <p>{fight.why}</p>
        {fightSlot && <p><b>{d.items[fightSlot.choice.id].name}</b> · {fightSlot.choice.why}</p>}
        {"item" in fight && fight.item && <p>Item situasi · <b>{d.items[fight.item].name}</b></p>}
        {fightAlternative && <details>
          <summary>Banding dengan {d.items[fightAlternative.id].name}</summary>
          <p>{fightAlternative.why}</p>
        </details>}
        {fight.pivot && <p><b>Bila patut ubah?</b> {fight.pivot}</p>}
      </section>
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
        <div className="inset">
          <h4>Profil asas · {scout.roles}</h4>
          <p>
            {scout.traits.join(" ")} {scout.weakness}
          </p>
          <p>{scout.lane}</p>
          {scout.item && scout.rune && (
            <p>
              Pilihan awal: {scout.item.name} ({scout.item.gold.total}g) dan{" "}
              {scout.rune.name}. {scout.why}
            </p>
          )}
          <small>
            Build penuh, rune page dan pengiraan skill belum disahkan untuk
            champion atau patch ni.
          </small>
        </div>
      ) : (
        <>
          <div className="between">
            <h4>Urutan beli item</h4>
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
          <div className="buildSteps">
            {b.slots.map((s, i) => (
              <button
                key={s.choice.id}
                aria-pressed={idx === i}
                onClick={() => {
                  setFocus(i);
                  setAlt("");
                }}
              >
                {icon(s.choice.id, 36)}
                <span>
                  {i + 1}. {d.items[s.choice.id].name}
                </span>
              </button>
            ))}
          </div>
          <div className="draftReasons">
            <h4>Kenapa beli ikut urutan ni?</h4>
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
              <p>Dengan {fmt(b.settComparison.priorHP)} bonus HP daripada item siap sebelumnya,
                Bloodmail beri {fmt(b.settComparison.fullHealthAD)} AD pada HP penuh.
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
            <summary>Ubah playstyle (pilihan)</summary>
            <div>
              <div className="between">
                <h4>Keutamaan {c.name}</h4>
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
                Anggaran nilai stat asas{" "}
                {fmt(componentValue(d.items[slot.choice.id], d.items))}g ikut
                harga komponen satu stat. Passive dan stat tanpa komponen
                rujukan dikecualikan.
              </p>
              <details>
                <summary>Stat & passive rasmi</summary>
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
                  <p>{alt.why}</p>
                </>
              )}
              <Compare
                d={d}
                c={c}
                selected={slot.choice.id}
                alternative={alt?.id}
                priorItemHP={b.settComparison?.slot === idx ? b.settComparison.priorHP : 0}
              />
            </article>
          )}
          <small>
            Urutan ni fleksibel. Banding setiap slot sebagai keputusan beli.
            Kalau role quest perlukan slot sendiri, utamakan quest dan tangguh
            item terakhir.
          </small>
        </>
      )}
      <details>
        <summary>Kit & panduan matchup</summary>
        <p>
          {deep[id]?.kit ??
            "Profil asas. Detail scaling dan interaksi item champion ni belum disahkan."}
        </p>
        {foes.length > 0 && id !== "Sett" && (
          <p>{matchup(id, foes, friends, lane, d.champions)[0]}</p>
        )}
        {deep[id] && <p>{deep[id].directions}</p>}
        {pending[id] && (
          <details>
            <summary>Pengiraan belum disahkan</summary>
            <p>{pending[id]}</p>
          </details>
        )}
      </details>
    </div>
  );
}
