import React, { useState } from "react";
import { analyze, advise, labels, matchup, pickTiers, weights } from "../core/draft.ts";
import type { Category, PickScope } from "../core/draft.ts";
import { damage, deep, lanes } from "../data/intelligence.ts";
import { roles } from "../data/types.ts";
import type { PanelProps } from "./BuildPanel.tsx";
import { BuildPanel } from "./BuildPanel.tsx";
import { Icon, SpriteIcon } from "./Icons.tsx";
export function Analysis({
  tab,
  onTab,
  onPick,
  openPool,
  ...props
}: PanelProps & {
  tab: string;
  onTab: (t: string) => void;
  onPick: (id: string) => void;
  openPool: () => void;
}) {
  const { p, d, local } = props,
    a = analyze(p),
    mine = p.picks[roles.indexOf(p.role)],
    friends = a.ally.ids.filter((id) => id !== mine);
  const ids = (xs: string[]) =>
    xs.map((x) => d.champions[x]?.name ?? x).join(", ");
  const notes = matchup(
    mine ?? "",
    a.enemy.ids,
    friends,
    p.picks[roles.indexOf(p.role) + 5],
    d.champions,
  );
  const [scope, setScope] = useState<PickScope>("autofill");
  const firstPick = p.picks.every(id => !id);
  const suggestions = tab === "Suggestion pick" ? advise(p, d.champions, scope) : [];
  function pickCard(s: (typeof suggestions)[number]) {
    return (
      <div className="suggestion" key={s.id}>
        <div className="row">
          <SpriteIcon image={d.champions[s.id].image} version={d.version} localVersion={local} size={36} />
          <div><b>{d.champions[s.id].name}</b><small>{s.mastery}</small></div>
          <button className="pickBtn" aria-label={`${mine ? "Ganti dengan" : "Pick"} ${d.champions[s.id].name} untuk ${p.role}`}
            onClick={() => onPick(s.id)}>{mine ? "Ganti" : "Pick"}</button>
        </div>
        <p>{s.notes.join(" ")}</p>
      </div>
    );
  }
  return (
    <aside className="analysisCol">
      <section className="panel">
        <div className="panelTitle">
          <div>
            <Icon name="analysis" />
            <h2>Analisis draft</h2>
          </div>
          <span className="auto">
            <i /> Auto
          </span>
        </div>
        <div className="tabs">
          {["Ringkasan", "Suggestion pick", "Matchup", "Build & rune"].map((t) => (
            <button key={t} aria-pressed={t === tab} onClick={() => onTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="body">
          {tab === "Suggestion pick" ? (
            <>
              <div className="between">
                <h3>Suggestion pick · {p.role}</h3>
                <button className="link" onClick={openPool}>Edit pool</button>
              </div>
              <div className="filters" role="group" aria-label="Pilih senarai champion">
                <button aria-pressed={scope === "autofill"} onClick={() => setScope("autofill")}>Autofill · semua pick {p.role}</button>
                <button aria-pressed={scope === "pool"} onClick={() => setScope("pool")}>Pool aku</button>
              </div>
              {firstPick ? (
                <p><b>First pick · {p.role}</b> · {suggestions.some(s => s.tier === "Sangat sesuai")
                  ? "Yang atas sekali paling fleksibel bila matchup belum tahu. Masih boleh bantu team kalau awal game susah."
                  : scope === "pool" ? "Cuba Autofill untuk tengok pilihan selamat di luar pool kau."
                    : "Pilihan utama dah kena ban. Semak calon lain ikut playstyle kau."}</p>
              ) : <p>Ikut {friends.length} pick kawan dan {a.enemy.ids.length} pick musuh. Pick paling ngam ada di atas.</p>}
              {pickTiers.map(tier => {
                const picks = suggestions.filter(s => s.tier === tier);
                if (!picks.length) return null;
                const preview = picks.slice(0, 3);
                return (
                  <section className="pickTier" key={p.role + scope + tier} aria-label={tier}>
                    <h4>{tier} <small>({picks.length})</small></h4>
                    {preview.map(pickCard)}
                    {picks.length > preview.length && (
                      <details>
                        <summary>Tengok {picks.length - preview.length} pick lagi</summary>
                        {picks.slice(preview.length).map(pickCard)}
                      </details>
                    )}
                  </section>
                );
              })}
              {!suggestions.length && <p>{scope === "pool"
                ? "Tak ada pick yang boleh dipilih dari pool kau untuk role ni. Cuba Autofill."
                : "Semua champion untuk role ni dah kena pick atau ban."}</p>}
              <details>
                <summary>Macam mana ranking ni jalan?</summary>
                {firstPick
                  ? <p>Untuk first pick, app utamakan champion yang boleh main selamat tanpa banyak bantuan, ada pilihan bila kena tekan dan masih berguna dalam teamfight. Bila ada pick, ranking terus ikut draft.</p>
                  : <p>Sangat sesuai bila kit champion tu ada kelebihan yang jelas dalam draft ni. Kurang sesuai bila risiko matchup lebih berat daripada apa yang pick tu tambah pada team.</p>}
                <p>Matchup dan combo team tentukan susunan dulu. Kalau seri, baru app tengok mastery dan playstyle kau. Champion luar pool pun boleh jadi pick nombor satu. Untuk bot lane, app kira dua-dua lawan. Ranking ni tak guna win rate.</p>
              </details>
            </>
          ) : tab === "Build & rune" ? (
            <BuildPanel {...props} key={mine} />
          ) : tab === "Matchup" ? (
            <div className="stack">
              <h3>Siapa kena hati-hati?</h3>
              {notes.map((n) => (
                <p key={n}>{n}</p>
              ))}
              {mine && deep[mine] && (
                <>
                  <h4>Lane & early game</h4>
                  <p>{deep[mine].lane}</p>
                  <h4>Mid game & objektif</h4>
                  <p>{a.ally.plan}</p>
                  <h4>Late game & teamfight</h4>
                  <p>{deep[mine].fight}</p>
                  <h4>Silap yang kena elak</h4>
                  <p>{deep[mine].limit}</p>
                </>
              )}
              {mine && (
                <details>
                  <summary>Profil {d.champions[mine].name}</summary>
                  <p>
                    {damage(mine)} ·{" "}
                    {roles.filter((r) => lanes[r].has(mine)).join(" / ") ||
                      "Role belum disemak"}
                  </p>
                  <p>{deep[mine]?.kit ?? "Profil masih asas."}</p>
                  {d.champions[mine].spells.map((s, i) => (
                    <p key={i}>
                      <b>{"QWER"[i]}</b> · {s.name}
                    </p>
                  ))}
                </details>
              )}
            </div>
          ) : (
            <>
              <div className="verdict">
                <small>
                  <Icon name="target" size={14} /> KELEBIHAN DRAFT
                </small>
                <h3>{a.verdict}</h3>
                <p>
                  {a.filled === 0
                    ? "Isi slot champion untuk mula bandingkan dua team."
                    : a.filled < 10
                      ? "Bacaan awal ikut pick yang dah masuk. Masih ada " +
                        (10 - a.filled) +
                        " slot kosong."
                      : "Draft dah penuh. Ini anggaran kekuatan dua-dua team."}
                </p>
                <div className="progress">
                  {p.picks.map((v, i) => (
                    <i
                      className={v ? (i < 5 ? "ally" : "enemy") : ""}
                      key={i}
                    />
                  ))}
                </div>
                <div className="between">
                  <small>Progress draft</small>
                  <b>{a.filled} / 10</b>
                </div>
              </div>
              <div className="sectionLabel">
                <h4>Profil komposisi</h4>
                <small>Kau / Musuh</small>
              </div>
              {(["front", "engage", "peel", "late"] as Category[]).map((k) => (
                <div className="metric" key={k}>
                  <span>{labels[k]}</span>
                  <div className="dual">
                    <i
                      style={{ width: (a.ally.n ? a.ally.scores[k] : 0) + "%" }}
                    />
                    <i
                      style={{
                        width: (a.enemy.n ? a.enemy.scores[k] : 0) + "%",
                      }}
                    />
                  </div>
                  <small>
                    {a.ally.n ? Math.round(a.ally.scores[k]) : "–"} /{" "}
                    {a.enemy.n ? Math.round(a.enemy.scores[k]) : "–"}
                  </small>
                </div>
              ))}
              <details>
                <summary>Semua 12 kategori</summary>
                <small>
                  Skor 0–100 ikut kit champion. Belum diuji dengan keputusan game sebenar.
                </small>
                <table>
                  <thead>
                    <tr>
                      <th>Kategori</th>
                      <th>Weight</th>
                      <th>Kau</th>
                      <th>Musuh</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(weights) as Category[]).map((k) => (
                      <tr key={k}>
                        <td>{labels[k]}</td>
                        <td>{weights[k]}%</td>
                        <td>{a.ally.n ? Math.round(a.ally.scores[k]) : "–"}</td>
                        <td>
                          {a.enemy.n ? Math.round(a.enemy.scores[k]) : "–"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
              {a.ally.n >= 2 && a.enemy.n >= 2 && (
                <p>
                  <small>
                    Skor draft · Kau {a.ally.total.toFixed(1)} /
                    Musuh {a.enemy.total.toFixed(1)}. Skor penuh 100.
                  </small>
                </p>
              )}
              {a.filled > 0 && (
                <div className="stack">
                  {[a.ally, a.enemy].map((t, i) => (
                    <details key={i} open={undefined}>
                      <summary>
                        {i ? "Team musuh" : "Team kau"} ·{" "}
                        {t.n ? t.style : "Belum jelas"}
                      </summary>
                      {t.n > 0 && (
                        <>
                          <p>
                            Kuat pada {labels[t.strength]}. Bahagian paling
                            lemah setakat ni ialah {labels[t.weak]}.
                          </p>
                          <p>
                            {t.plan} Kalau susah menang 5v5, kutip wave dulu dan
                            cari kelebihan nombor.
                          </p>
                          <p>
                            Profil damage ikut champion · {t.physical} physical,{" "}
                            {t.magic} magic, {t.mixed} campuran. True damage:{" "}
                            {ids(t.trueDamage) || "belum dikenal pasti"}.
                          </p>
                        </>
                      )}
                      <small>
                        App boleh nilai {t.n} daripada {t.ids.length} pick. Jenis damage boleh berubah ikut build.
                      </small>
                    </details>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </aside>
  );
}
