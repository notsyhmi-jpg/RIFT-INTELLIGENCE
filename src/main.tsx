import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Dataset, Role, Profile } from "./data/types.ts";
import { roles, VERIFIED } from "./data/types.ts";
import { baseline, refresh, getJSON, valid } from "./data/loader.ts";
import {
  choose,
  empty,
  fresh,
  key,
  nextSlot,
  restore,
  swap,
} from "./core/profile.ts";
import { Brand, Icon, SpriteIcon } from "./ui/Icons.tsx";
import { Pool, Picker } from "./ui/Picker.tsx";
import { Analysis } from "./ui/Analysis.tsx";
import "./style.css";
type Page = "draft" | "pool" | "data";
const titles: Record<Page, string> = {
  draft: "Bilik draft",
  pool: "Champion pool",
  data: "Data & sumber",
};
const roleIcons = ["top", "jungle", "mid", "adc", "support"] as const;
function App({
  initial,
  bundledVersion,
  verified,
}: {
  initial: Dataset;
  bundledVersion: string;
  verified: Dataset;
}) {
  const [current, setData] = useState(initial),
    [warning, warn] = useState(""),
    [sync, syncing] = useState(false),
    [latest, setLatest] = useState("");
  const [useLatest, setUseLatest] = useState(() => {
    try {
      return localStorage.getItem("rift.dataset") === "latest";
    } catch {
      return false;
    }
  });
  const d = useLatest ? current : verified;
  const local =
    d.version === verified.version ? verified.version : bundledVersion;
  const [p, setP] = useState<Profile>(() => {
    try {
      return restore(
        localStorage.getItem(key),
        new Set(Object.keys(d.champions)),
      );
    } catch {
      return fresh();
    }
  });
  const [page, nav] = useState<Page>("draft"),
    [slot, setSlot] = useState<number | "ban">(roles.indexOf(p.role)),
    [swapping, setSwap] = useState(false),
    [tab, setTab] = useState("Ringkasan"),
    [storageProblem, storageWarn] = useState(false),
    [confirm, setConfirm] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(p));
      storageWarn(false);
    } catch {
      storageWarn(true);
    }
  }, [p]);
  async function check() {
    syncing(true);
    const r = await refresh(current);
    setData(r.data);
    setLatest(r.latest);
    warn(r.warning);
    if (useLatest && r.data.version !== current.version)
      setP((prev) =>
        restore(JSON.stringify(prev), new Set(Object.keys(r.data.champions))),
      );
    syncing(false);
  }
  useEffect(() => {
    void check();
  }, []);
  const filled = p.picks.filter(Boolean).length,
    mine = roles.indexOf(p.role);
  function pick(id: string, target = slot) {
    const n = choose(p, target, id);
    if (n === p) return;
    setP(n);
    setSwap(false);
    if (target !== "ban") setSlot(nextSlot(n, target));
  }
  function select(i: number) {
    if (swapping && slot !== "ban") {
      setP(swap(p, slot, i));
      setSwap(false);
    }
    setSlot(i);
  }
  function changeRole(r: Role) {
    setP({ ...p, role: r });
    setSlot(roles.indexOf(r));
    setSwap(false);
  }
  const props = { d, p, setP, local };
  const go = (v: Page) => {
    nav(v);
    setConfirm(false);
  };
  return (
    <div className={"app " + (p.compact ? "compact" : "")}>
      <aside className="sidebar">
        <div className="brand">
          <Brand />
          <div>
            <strong>RIFT</strong>
            <span>INTELLIGENCE</span>
          </div>
        </div>
        <small className="navLabel">WORKSPACE</small>
        <nav>
          {(["draft", "pool", "data"] as Page[]).map((k) => (
            <button
              key={k}
              title={titles[k]}
              aria-current={page === k ? "page" : undefined}
              onClick={() => go(k)}
            >
              <Icon name={k} />
              <span>{titles[k]}</span>
            </button>
          ))}
        </nav>
        <div className="sideBottom">
          <div className="connection">
            <i /> <span>Profil lokal</span>
          </div>
          <button
            title="Kecilkan atau besarkan sidebar"
            aria-label="Kecilkan atau besarkan sidebar"
            onClick={() => setP({ ...p, compact: !p.compact })}
          >
            <Icon name="menu" />
            <span>{p.compact ? "Besarkan" : "Kecilkan sidebar"}</span>
          </button>
        </div>
      </aside>
      <main>
        <header>
          <div className="crumb">
            Workspace <Icon name="chevron" size={12} /> <b>{titles[page]}</b>
          </div>
          <button className="version" onClick={() => go("data")}>
            <i /> Data Dragon {d.version} · {useLatest ? "Roster" : "Formula"}
          </button>
        </header>
        <div className="content">
          <div className="heading">
            <div>
              <h1>{titles[page]}</h1>
              <p>
                {page === "draft"
                  ? "Susun pick, semak matchup dan rancang build kau."
                  : page === "pool"
                    ? "Pilih champion yang kau main dan tetapkan mastery ikut role."
                    : "Semak patch, sumber data dan liputan analisis."}
              </p>
            </div>
            {page === "draft" && (
              <button
                className="reset"
                disabled={!filled && !p.bans.length}
                onClick={() => setConfirm(true)}
              >
                <Icon name="reset" />
                Reset draft
              </button>
            )}
          </div>
          {confirm && (
            <div role="alert" className="notice between">
              Kosongkan semua pick dan ban?
              <div>
                <button onClick={() => setConfirm(false)}>Batal</button>{" "}
                <button
                  onClick={() => {
                    setP({ ...p, picks: empty(), bans: [] });
                    setConfirm(false);
                    setSlot(mine);
                    setSwap(false);
                  }}
                >
                  Ya, reset
                </button>
              </div>
            </div>
          )}
          {warning && (
            <div role="status" className="notice">
              {warning}
            </div>
          )}
          {storageProblem && (
            <div role="alert" className="notice">
              Browser tak benarkan simpan profil. Perubahan sesi ni mungkin
              hilang bila refresh.
            </div>
          )}
          {page === "draft" ? (
            <div className="workspace">
              <div className="stack leftCol">
                <section className="panel">
                  <div className="panelTitle">
                    <div>
                      <Icon name="draft" />
                      <h2>Papan draft</h2>
                    </div>
                    <span className="statusTag">
                      {filled === 10 ? "Lengkap" : "Draft belum lengkap"}
                    </span>
                  </div>
                  <div className="roleRow">
                    <label htmlFor="role">Role kau</label>
                    <select
                      id="role"
                      value={p.role}
                      onChange={(e) => changeRole(e.target.value as Role)}
                    >
                      {roles.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                    <button className="link" onClick={() => {
                      setTab("Cadangan pick");
                      document.querySelector(".analysisCol")?.scrollIntoView({ block: "start" });
                    }}>Cadangkan pick</button>
                    <button
                      className="myPick"
                      onClick={() => {
                        setSlot(mine);
                        setSwap(false);
                        document
                          .getElementById("picker")
                          ?.scrollIntoView({ block: "nearest" });
                      }}
                    >
                      {p.picks[mine]
                        ? d.champions[p.picks[mine]!]?.name
                        : "Pilih champion kau"}{" "}
                      <Icon name="chevron" size={12} />
                    </button>
                  </div>
                  <div className="teams">
                    {[0, 1].map((side) => (
                      <div
                        key={side}
                        className={side ? "enemyTeam" : "allyTeam"}
                      >
                        <div className="teamHead">
                          <span>
                            <i />
                            {side ? "Team musuh" : "Team kau"}
                          </span>
                          <small>
                            {
                              p.picks
                                .slice(side * 5, side * 5 + 5)
                                .filter(Boolean).length
                            }
                            /5
                          </small>
                        </div>
                        {roles.map((r, j) => {
                          const i = side * 5 + j,
                            id = p.picks[i],
                            champ = id ? d.champions[id] : null;
                          return (
                            <div
                              className={
                                "slot " + (slot === i ? "selected" : "")
                              }
                              key={i}
                            >
                              <button
                                className="slotBtn"
                                aria-pressed={slot === i}
                                aria-label={
                                  (side ? "Musuh " : "Kau ") +
                                  r +
                                  " " +
                                  (champ?.name ?? "kosong")
                                }
                                onClick={() => select(i)}
                              >
                                {champ ? (
                                  <SpriteIcon
                                    image={champ.image}
                                    version={d.version}
                                    localVersion={local}
                                    size={34}
                                  />
                                ) : (
                                  <span className="roleIcon">
                                    <Icon name={roleIcons[j]} size={18} />
                                  </span>
                                )}
                                <span>
                                  <small>
                                    {r}
                                    {i === mine ? " · Kau" : ""}
                                  </small>
                                  <b>{champ?.name ?? "Pilih champion"}</b>
                                </span>
                                {!champ && <em>+</em>}
                              </button>
                              {champ && (
                                <button
                                  className="remove"
                                  aria-label={
                                    "Buang " + champ.name + " dari draft"
                                  }
                                  onClick={() => {
                                    setP({
                                      ...p,
                                      picks: p.picks.map((v, k) =>
                                        k === i ? null : v,
                                      ),
                                    });
                                    setSlot(i);
                                    setSwap(false);
                                  }}
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="boardTools">
                    <button
                      disabled={slot === "ban" || (!swapping && !p.picks[slot])}
                      aria-pressed={swapping}
                      onClick={() => setSwap(!swapping)}
                    >
                      <Icon name="swap" />
                      {swapping ? "Pilih slot tujuan" : "Swap posisi"}
                    </button>
                    <span> {filled}/10 pick</span>
                  </div>
                  <div className="bans">
                    <div className="between">
                      <b>
                        <Icon name="ban" size={15} /> Champion ban
                      </b>
                      <button
                        className="link"
                        disabled={p.bans.length >= 10}
                        onClick={() => {
                          setSlot("ban");
                          setSwap(false);
                        }}
                      >
                        {slot === "ban" ? "Sedang pilih ban" : "+ Tambah ban"}
                      </button>
                    </div>
                    {p.bans.length ? (
                      <div className="chips">
                        {p.bans.map((id) => (
                          <button
                            key={id}
                            onClick={() =>
                              setP({
                                ...p,
                                bans: p.bans.filter((b) => b !== id),
                              })
                            }
                          >
                            {d.champions[id].name} ×
                          </button>
                        ))}
                      </div>
                    ) : (
                      <small>Belum ada ban</small>
                    )}
                  </div>
                </section>
                <div id="picker">
                  <Picker {...props} slot={slot} onPick={(id) => pick(id)} />
                </div>
              </div>
              <Analysis
                {...props}
                tab={tab}
                onTab={setTab}
                onPick={(id) => pick(id, mine)}
                openPool={() => go("pool")}
              />
            </div>
          ) : page === "pool" ? (
            <Pool {...props} />
          ) : (
            <section className="panel dataPage">
              <div className="panelTitle">
                <div>
                  <Icon name="data" />
                  <h2>Rekod data</h2>
                </div>
              </div>
              <div className="body stack">
                <h3>Data Dragon {d.version}</h3>
                <label>
                  Dataset simulasi{" "}
                  <select
                    value={useLatest ? "latest" : "verified"}
                    onChange={(e) => {
                      const next = e.target.value === "latest";
                      const target = next ? current : verified;
                      const referenced = [
                        ...p.picks,
                        ...p.bans,
                        ...p.pool.map((x) => x.id),
                        ...p.favorites,
                        ...Object.keys(p.priorities),
                      ];
                      if (
                        referenced.some((id) => id && !target.champions[id])
                      ) {
                        warn(
                          "Ada champion dalam profil kau yang belum wujud pada patch tu. Guna dataset sekarang untuk draft ni.",
                        );
                        return;
                      }
                      setUseLatest(next);
                      try {
                        localStorage.setItem(
                          "rift.dataset",
                          next ? "latest" : "verified",
                        );
                      } catch {
                        storageWarn(true);
                      }
                    }}
                  >
                    <option value="verified">
                      Build &amp; formula disahkan · {verified.version}
                    </option>
                    <option value="latest">
                      Roster terbaru tersedia · {current.version}
                    </option>
                  </select>
                </label>
                {current.version !== verified.version && (
                  <p>
                    Untuk build dan kiraan enam champion, guna{" "}
                    {verified.version}. Data {current.version} tersedia untuk
                    draft asas sementara formula patch tu disemak.
                  </p>
                )}
                <p>
                  {Object.keys(d.champions).length} champion · {d.runes.length}{" "}
                  rune tree · Summoner’s Rift. Versi Data Dragon terbaru yang
                  dikesan: {latest || "belum pasti"}. Patch live ikut region
                  belum disahkan.
                </p>
                <button disabled={sync} onClick={() => void check()}>
                  {sync ? "Tengah semak Riot…" : "Semak versi Riot"}
                </button>
                <h4>Sumber & keyakinan</h4>
                <p>
                  Stat asas, ikon, harga, rune dan cooldown datang daripada
                  Riot. Formula champion dan shard disemak dengan fail game
                  CommunityDragon 16.23 pada 8 Disember 2026. Formula dan
                  pilihan shop terperinci terikat pada {VERIFIED}.
                </p>
                <p>
                  Sett, Twisted Fate, Viktor, Jhin, Miss Fortune dan Xayah ada
                  profil terperinci. Rating draft dan role ialah penilaian
                  kurasi. Role atau kit baru mungkin belum diliputi. Tiada win
                  rate atau sampel meta yang disahkan.
                </p>
                <p>
                  Simulasi draft diisi manual. Pendaftaran dan audit Developer
                  Portal diperlukan untuk produk yang disediakan kepada pemain.
                </p>
                <div className="sources">
                  <a href="https://developer.riotgames.com/docs/lol">
                    Dokumentasi Riot ↗
                  </a>
                  <a href="https://developer.riotgames.com/policies/general">
                    Polisi Riot ↗
                  </a>
                  <a href="https://raw.communitydragon.org/16.23/game/data/characters/">
                    Fail game 16.23 ↗
                  </a>
                </div>
              </div>
            </section>
          )}
          <footer>
            RIFT Intelligence isn't endorsed by Riot Games and doesn't reflect
            the views or opinions of Riot Games or anyone officially involved in
            producing or managing Riot Games properties. Riot Games, and all
            associated properties are trademarks or registered trademarks of
            Riot Games, Inc.
          </footer>
        </div>
      </main>
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
Promise.all([
  baseline(),
  getJSON("/riot/version.json"),
  getJSON("/riot/" + VERIFIED + "/snapshot.json"),
])
  .then(([d, local, verified]) => {
    if (
      !valid(verified) ||
      verified.version !== VERIFIED ||
      typeof local !== "string"
    )
      throw Error("Snapshot tak sah.");
    root.render(<App initial={d} bundledVersion={local} verified={verified} />);
  })
  .catch(() =>
    root.render(
      <div className="empty">
        <h2>Data lokal belum boleh dibuka</h2>
        <p>Pastikan fail snapshot tersedia, kemudian cuba lagi.</p>
        <button onClick={() => location.reload()}>Cuba lagi</button>
      </div>,
    ),
  );
