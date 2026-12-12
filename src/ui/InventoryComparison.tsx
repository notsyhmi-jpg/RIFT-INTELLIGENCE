import React from "react";
import type { Dataset } from "../data/types.ts";
import { itemStats } from "../core/math.ts";

function totals(d: Dataset, inventory: string[]) {
  const result: Record<string, number> = {};
  for (const key of inventory) {
    for (const [stat, value] of Object.entries(itemStats(d.items[key]))) {
      result[stat] = (result[stat] ?? 0) + value;
    }
  }
  return result;
}

const display = (stat: string, value = 0) => stat.startsWith("%")
  ? (value * 100).toLocaleString("ms-MY", { maximumFractionDigits: 2 }) + "%"
  : value.toLocaleString("ms-MY", { maximumFractionDigits: 2 });

export function InventoryComparison({ d, selected, alternative, owned }: {
  d: Dataset; selected: string; alternative?: string; owned: string[];
}) {
  const before = totals(d, owned);
  const left = totals(d, [...owned, selected]);
  const right = alternative ? totals(d, [...owned, alternative]) : undefined;
  const rows = [...new Set([...Object.keys(left), ...Object.keys(right ?? {})])].filter(stat =>
    left[stat] !== before[stat] || (right && right[stat] !== before[stat]));
  const difference = alternative ? d.items[selected].gold.total - d.items[alternative].gold.total : 0;
  return <section aria-label="Banding inventori">
    <h4>Banding stat item</h4>
    <p>Sebelum slot {owned.length + 1} · {owned.map(k => d.items[k].name).join(" + ") || "Belum ada item siap"}.</p>
    {alternative && <p>{difference === 0 ? "Harga kedua-dua item sama." :
      `${d.items[selected].name} ${Math.abs(difference)}g lebih ${difference > 0 ? "mahal" : "murah"} daripada ${d.items[alternative].name}.`}</p>}
    <div className="scrollTable"><table>
      <thead><tr><th>Stat item</th><th>Sebelum</th><th>{d.items[selected].name}</th>
        {alternative && <th>{d.items[alternative].name}</th>}</tr></thead>
      <tbody>{rows.map(stat => <tr key={stat}>
        <td>{stat.replace(/^%/, "")}</td><td>{display(stat, before[stat])}</td>
        <td>{display(stat, left[stat])}</td>{right && <td>{display(stat, right[stat])}</td>}
      </tr>)}</tbody>
    </table></div>
    <small>Jumlah stat yang tertulis pada item siap sahaja. Starter, rune, passive, stack, had stat dan damage skill tak termasuk.</small>
  </section>;
}
