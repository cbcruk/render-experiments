import type { DrawingContext } from "bwip-js";
import { measureText } from "./measure-text.ts";
import { ellipseToPath, escapeXml, pointsToPath } from "./path.utils.ts";

export function svgDrawing(): DrawingContext<string> {
  let width = 0;
  let height = 0;
  let currentFill = "000000";
  const parts: string[] = [];

  return {
    scale() {
      return null;
    },
    measure(str, font, fwidth, fheight) {
      return measureText(str, font, fwidth, fheight);
    },
    init(w, h) {
      width = w;
      height = h;
    },
    line(x0, y0, x1, y1, lw, rgb) {
      parts.push(
        `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#${rgb}" stroke-width="${lw}" />`,
      );
    },
    fill(rgb) {
      currentFill = rgb;
    },
    polygon(pts) {
      parts.push(`<path d="${pointsToPath(pts)}" fill="#${currentFill}" />`);
    },
    hexagon(pts) {
      parts.push(`<path d="${pointsToPath(pts)}" fill="#${currentFill}" />`);
    },
    ellipse(x, y, rx, ry) {
      parts.push(`<path d="${ellipseToPath(x, y, rx, ry)}" fill="#${currentFill}" />`);
    },
    text(x, y, str, rgb, font) {
      parts.push(
        `<text x="${x}" y="${y}" fill="#${rgb}" font-family="${escapeXml(font.name)}" font-size="${font.height}">${escapeXml(str)}</text>`,
      );
    },
    end() {
      return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
        parts.join(""),
        "</svg>",
      ].join("");
    },
  };
}
