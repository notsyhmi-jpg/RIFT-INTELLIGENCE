import type { Dataset, Champion, Item, Tree, Summoner } from "./types.ts";
const host = "https://ddragon.leagueoflegends.com";
export type GetJSON = (url: string) => Promise<unknown>;
export const getJSON: GetJSON = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw Error("Data Riot tak sampai.");
  return res.json();
};
export function valid(data: unknown): data is Dataset {
  if (!data || typeof data !== "object") return false;
  const d = data as Dataset;
  return (
    /^\d+\.\d+\.\d+$/.test(d.version) &&
    !!d.champions &&
    Object.keys(d.champions).length > 0 &&
    Object.entries(d.champions).every(
      ([id, c]) =>
        c?.id === id &&
        c.name &&
        c.image?.sprite &&
        c.stats?.hp > 0 &&
        Array.isArray(c.tags) &&
        c.passive?.name &&
        c.spells?.length >= 4 &&
        c.spells.every((s) => s.name && Array.isArray(s.cooldown)),
    ) &&
    !!d.items &&
    Object.values(d.items).some(
      (i) => i?.maps?.["11"] && i.name && i.gold?.purchasable,
    ) &&
    Object.values(d.items).every(
      (i) =>
        i?.maps &&
        (!i.maps["11"] || i.name) &&
        i.gold &&
        i.stats &&
        i.image?.sprite &&
        typeof i.description === "string",
    ) &&
    Array.isArray(d.runes) &&
    d.runes.length > 0 &&
    d.runes.every(
      (t) =>
        t.slots?.length === 4 &&
        t.slots.every(
          (s) => s.runes?.length && s.runes.every((r) => r.key && r.name),
        ),
    ) &&
    !!d.summoners?.SummonerFlash?.modes?.includes("CLASSIC")
  );
}
// Each IndexedDB transaction replaces the entire version or keeps the previous one.
async function cache(
  action: "read" | "write",
  data?: Dataset,
): Promise<Dataset | undefined> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("rift-data", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("release");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction(
          "release",
          action === "read" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("release");
      const query =
        action === "read" ? store.get("latest") : store.put(data, "latest");
      tx.oncomplete = () => {
        db.close();
        resolve(action === "read" ? query.result : undefined);
      };
      tx.onabort = tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export async function baseline() {
  let cached: Dataset | undefined;
  try {
    const d = await cache("read");
    if (valid(d)) cached = d;
  } catch {
    /* Use bundled data when storage is unavailable. */
  }
  try {
    const bundled = await getJSON("/riot/snapshot.json");
    if (valid(bundled)) {
      return cached &&
        cached.version.localeCompare(bundled.version, "en", {
          numeric: true,
        }) >= 0
        ? cached
        : bundled;
    }
  } catch {
    /* Recover from a missing local release using the last complete cache. */
  }
  if (cached) return cached;
  throw Error("Fail data lokal rosak. Muat semula snapshot Riot.");
}
export async function refresh(
  previous: Dataset,
  get: GetJSON = getJSON,
  save = (d: Dataset) => cache("write", d),
) {
  let latest = "";
  try {
    const versions = await get(host + "/api/versions.json");
    if (!Array.isArray(versions) || !/^\d+\.\d+\.\d+$/.test(versions[0]))
      throw Error();
    latest = versions[0];
    if (latest === previous.version)
      return { data: previous, warning: "", latest };
    const path = host + "/cdn/" + latest + "/data/en_US/";
    async function pack<T>(name: string) {
      const p = (await get(path + name + ".json")) as {
        version?: string;
        data: Record<string, T>;
      };
      if (!p.data || (p.version && p.version !== latest)) throw Error();
      return p.data;
    }
    const [index, items, summoners, runes] = await Promise.all([
      pack<Champion>("champion"),
      pack<Item>("item"),
      pack<Summoner>("summoner"),
      get(path + "runesReforged.json"),
    ]);
    const champions: Record<string, Champion> = {};
    const ids = Object.keys(index);
    for (let start = 0; start < ids.length; start += 8) {
      await Promise.all(
        ids.slice(start, start + 8).map(async (id) => {
          champions[id] = (await pack<Champion>("champion/" + id))[id];
        }),
      );
    }
    const data = {
      version: latest,
      champions,
      items,
      summoners,
      runes: runes as Tree[],
    };
    if (!valid(data)) throw Error();
    try {
      await save(data);
    } catch {
      return {
        data,
        latest,
        warning: "Data baru dah sampai, tapi browser tak dapat simpan cache.",
      };
    }
    return { data, latest, warning: "" };
  } catch {
    return {
      data: previous,
      latest,
      warning:
        "Sync Riot tak lengkap. Guna salinan lokal " + previous.version + ".",
    };
  }
}
