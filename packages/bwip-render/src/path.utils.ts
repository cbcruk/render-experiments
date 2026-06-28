import type { Point } from "./drawing.types.ts";

export function pointsToPath(pts: Point[]): string {
  if (pts.length === 0) {
    return "";
  }
  const [first, ...rest] = pts;
  const head = `M${first[0]},${first[1]}`;
  const tail = rest.map(([x, y]) => `L${x},${y}`).join("");
  return `${head}${tail}Z`;
}

export function ellipseToPath(x: number, y: number, rx: number, ry: number): string {
  return [
    `M${x - rx},${y}`,
    `a${rx},${ry} 0 1,0 ${rx * 2},0`,
    `a${rx},${ry} 0 1,0 ${-rx * 2},0`,
    "Z",
  ].join("");
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function hexToRgb01(rgb: string): [number, number, number] {
  const hex = rgb.padStart(6, "0").slice(-6);
  const r = Number.parseInt(hex.slice(0, 2), 16) / 255;
  const g = Number.parseInt(hex.slice(2, 4), 16) / 255;
  const b = Number.parseInt(hex.slice(4, 6), 16) / 255;
  return [r, g, b];
}

export function toWinAnsi(str: string): string {
  return str.replace(/[^\x20-\x7E]/g, "?");
}
