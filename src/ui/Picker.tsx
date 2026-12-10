import React, { useState } from "react";
import { roles, mastery } from "../data/types.ts";
import type { Role } from "../data/types.ts";
import { search } from "../data/intelligence.ts";
import type { PanelProps } from "./BuildPanel.tsx";
import { Icon, SpriteIcon } from "./Icons.tsx";
export function Picker({
  d,
  p,
  setP,
  local,
  onPick,
  slot,
  pool = false,
}: {
  onPick: (id: string) => void;
  slot: number | "ban";
  pool?: boolean;
} & PanelProps) {
  const [q, query] = useState(""),
    [role, setRole] = useState<Role | "Semua">("Semua"),
    [show, filter] = useState("Semua");
  let list = search(Object.values(d.champions), q, role);
  if (show === "Favorit") list = list.filter((c) => p.favorites.includes(c.id));
  if (show === "Terbaru")
    list = list
      .filter((c) => p.recent.includes(c.id))
      .sort((a, b) => p.recent.indexOf(a.id) - p.recent.indexOf(b.id));
  if (show === "Pool")
    list = list.filter((c) => p.pool.some((x) => x.id === c.id));
  return (
    <section className="panel picker">
      <div className="panelTitle">
        <div>
          <Icon name="search" />
          <h2>Pilih champion</h2>
        </div>
        <span className="meta">{list.length} champion</span>
      </div>
      <div className="pickerBody">
        <small>
          {pool
            ? "Tambah ke pool " + p.role
            : slot === "ban"
              ? "Pilih champion untuk ban"
              : "Isi slot " +
                roles[slot % 5] +
                " · " +
                (slot < 5 ? "Team kau" : "Team musuh")}
        </small>
        <div className="searchRow">
          <div className="searchBox">
            <Icon name="search" />
            <input
              aria-label="Cari champion"
              placeholder="Cari champion atau alias, contoh TF…"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
            {q && (
              <button aria-label="Kosongkan carian" onClick={() => query("")}>
                <Icon name="cross" size={14} />
              </button>
            )}
          </div>
          <select
            aria-label="Tapis role"
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
          >
            {["Semua", ...roles].map((x) => (
              <option value={x} key={x}>
                {x === "Semua" ? "Semua role" : x}
              </option>
            ))}
          </select>
        </div>
        <div className="filters">
          {["Semua", "Pool", "Favorit", "Terbaru"].map((x) => (
            <button key={x} aria-pressed={show === x} onClick={() => filter(x)}>
              {x}
            </button>
          ))}
        </div>
        <div className="portraits">
          {list.map((c) => {
            const locked = pool
              ? p.pool.some((x) => x.id === c.id && x.role === p.role)
              : p.bans.includes(c.id) || p.picks.includes(c.id);
            const fav = p.favorites.includes(c.id);
            return (
              <div
                key={c.id}
                className={"portrait " + (locked ? "locked" : "")}
              >
                <button
                  disabled={locked}
                  onClick={() => {
                    onPick(c.id);
                    query("");
                  }}
                  aria-label={(pool ? "Tambah " : "Pilih ") + c.name}
                  title={c.name}
                >
                  <SpriteIcon
                    image={c.image}
                    version={d.version}
                    localVersion={local}
                    size={56}
                  />
                  <span>{c.name}</span>
                </button>
                <button
                  className={"fav " + (fav ? "marked" : "")}
                  aria-label={"Favorit " + c.name}
                  aria-pressed={fav}
                  onClick={() =>
                    setP({
                      ...p,
                      favorites: fav
                        ? p.favorites.filter((x) => x !== c.id)
                        : [...p.favorites, c.id],
                    })
                  }
                >
                  <Icon name="star" size={12} />
                </button>
              </div>
            );
          })}
        </div>
        {!list.length && (
          <p className="empty">
            Tak jumpa champion tu. Cuba nama pendek atau tukar ke Semua role.
          </p>
        )}
      </div>
    </section>
  );
}
export function Pool(props: PanelProps) {
  const { p, setP, d, local } = props;
  return (
    <div className="workspace">
      <section className="panel">
        <div className="panelTitle">
          <div>
            <Icon name="pool" />
            <h2>Pool {p.role}</h2>
          </div>
        </div>
        <div className="body stack">
          <label>
            Pool untuk role
            <select
              value={p.role}
              onChange={(e) => setP({ ...p, role: e.target.value as Role })}
            >
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          {p.pool
            .filter((x) => x.role === p.role)
            .map((entry) => (
              <div className="poolRow" key={entry.id}>
                <SpriteIcon
                  image={d.champions[entry.id].image}
                  version={d.version}
                  localVersion={local}
                />
                <b>{d.champions[entry.id].name}</b>
                <select
                  aria-label={"Mastery " + d.champions[entry.id].name}
                  value={entry.mastery}
                  onChange={(e) =>
                    setP({
                      ...p,
                      pool: p.pool.map((x) =>
                        x === entry
                          ? {
                              ...x,
                              mastery: e.target.value as typeof entry.mastery,
                            }
                          : x,
                      ),
                    })
                  }
                >
                  {mastery.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <button
                  aria-label={"Buang " + entry.id}
                  onClick={() =>
                    setP({ ...p, pool: p.pool.filter((x) => x !== entry) })
                  }
                >
                  <Icon name="cross" />
                </button>
              </div>
            ))}
          {!p.pool.some((x) => x.role === p.role) && (
            <p>Pool role ni kosong. Pilih champion untuk tambah.</p>
          )}
        </div>
      </section>
      <Picker
        {...props}
        pool
        slot={0}
        onPick={(id) =>
          setP({
            ...p,
            pool: [...p.pool, { id, role: p.role, mastery: "Baru belajar" }],
          })
        }
      />
    </div>
  );
}
