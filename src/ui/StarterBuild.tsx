import React from "react";
import type { Dataset } from "../data/types.ts";
import type { starterBuild } from "../core/starterBuild.ts";
import { SpriteIcon } from "./Icons.tsx";

export function StarterBuild({ plan, d, local }: {
  plan: NonNullable<ReturnType<typeof starterBuild>>;
  d: Dataset;
  local: string;
}) {
  const start = d.items[plan.start];
  return <section className="inset" aria-label="Turutan beli item">
    <h4>Turutan beli item</h4>
    <p className="row"><SpriteIcon image={start.image} version={d.version} localVersion={local} size={30} />
      <span>Mula dengan <b>{start.name}</b> · {start.gold.total}g</span></p>
    <ol className="kitItems">{plan.items.map(key => {
      const item = d.items[key];
      return <li key={key}><div className="row"><SpriteIcon image={item.image}
        version={d.version} localVersion={local} size={28} />
        <span>{item.name} <small>{item.gold.total}g</small></span></div></li>;
    })}</ol>
    <p>{plan.why}</p>
    {plan.notes.map(note => <p key={note}>{note}</p>)}
  </section>;
}
