import React from "react";
import type { Sprite } from "../data/types.ts";
export function SpriteIcon({
  image,
  version,
  localVersion,
  size = 38,
}: {
  image: Sprite;
  version: string;
  localVersion: string;
  size?: number;
}) {
  const url =
    version === localVersion
      ? "/riot/" + version + "/" + image.sprite
      : "https://ddragon.leagueoflegends.com/cdn/" +
        version +
        "/img/sprite/" +
        image.sprite;
  return (
    <span
      aria-hidden="true"
      className="sprite"
      style={{ width: size, height: size }}
    >
      <span
        style={{
          width: image.w,
          height: image.h,
          backgroundImage: "url(" + url + ")",
          backgroundPosition: "-" + image.x + "px -" + image.y + "px",
          transform: "scale(" + size / image.w + ")",
        }}
      />
    </span>
  );
}
export const icons = {
  draft: "M4 4h7v7H4z M14 4h6v7h-6z M4 14h7v6H4z M14 14h6v6h-6z",
  pool: "M12 3l9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  data: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0",
  search: "M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  analysis: "M3 20h18 M6 16v-4 M12 16V5 M18 16V9",
  reset: "M4 10a8 8 0 1 1 0 6 M4 4v6h6",
  ban: "M5 5l14 14 M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0",
  swap: "M3 8h16l-4-4 M21 16H5l4 4",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z",
  cross: "M6 6l12 12 M18 6L6 18",
  top: "M4 19V4h15l-5 5H9v5z",
  jungle: "M12 21C6 19 4 13 4 7l6 6-1-10 5 9 5-8c1 8-1 13-7 17z",
  mid: "M4 16L16 4h4v4L8 20H4z",
  adc: "M5 20l12-12 M12 4l8 8 M4 16l4 4 M13 3l8 8",
  support:
    "M3 7l7 3v5l-5-3z M21 7l-7 3v5l5-3z M12 4l2 2-2 2-2-2z M10 17l2 3 2-3",
  chevron: "M8 5l7 7-7 7",
  save: "M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6",
  bolt: "M13 2L5 14h6l-1 8 9-13h-7z",
  shield: "M12 3l8 3v6c0 4-4 7-8 10-4-3-8-6-8-10V6z",
  target: "M3 12h4m10 0h4M12 3v4m0 10v4 M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0",
};
export function Icon({
  name,
  size = 17,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Brand() {
  return (
    <svg
      aria-hidden="true"
      width="38"
      height="42"
      viewBox="0 0 40 44"
      fill="none"
    >
      <path
        d="M20 2 36 11v19L20 42 4 30V11z"
        stroke="#cca661"
        strokeWidth="2"
      />
      <path
        d="m11 27 6-17 12 3-4 8-6 1 8 9-6 2-8-11 9-4 1-3-4-1-5 15z"
        fill="#ddb777"
      />
    </svg>
  );
}
