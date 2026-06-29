import { Line, Path } from "@react-pdf/renderer";
import { ellipseToPath, pointsToPath } from "@render-experiments/bwip-render";
import type { DrawingContext } from "bwip-js";
import { createElement, type ReactElement } from "react";

export interface BarcodeSvg {
  width: number;
  height: number;
  children: ReactElement[];
}

export function reactPdfDrawing(): DrawingContext<BarcodeSvg> {
  let width = 0;
  let height = 0;
  let currentFill = "000000";
  let key = 0;
  const children: ReactElement[] = [];

  return {
    scale() {
      return null;
    },
    measure(_str, _font, fwidth, fheight) {
      return { width: fwidth, ascent: fheight * 0.8, descent: fheight * 0.2 };
    },
    init(w, h) {
      width = w;
      height = h;
    },
    line(x0, y0, x1, y1, lw, rgb) {
      children.push(
        createElement(Line, {
          key: key++,
          x1: x0,
          y1: y0,
          x2: x1,
          y2: y1,
          strokeWidth: lw,
          stroke: `#${rgb}`,
        }),
      );
    },
    fill(rgb) {
      currentFill = rgb;
    },
    polygon(pts) {
      children.push(
        createElement(Path, {
          key: key++,
          d: pointsToPath(pts),
          fill: `#${currentFill}`,
        }),
      );
    },
    hexagon(pts) {
      children.push(
        createElement(Path, {
          key: key++,
          d: pointsToPath(pts),
          fill: `#${currentFill}`,
        }),
      );
    },
    ellipse(x, y, rx, ry) {
      children.push(
        createElement(Path, {
          key: key++,
          d: ellipseToPath(x, y, rx, ry),
          fill: `#${currentFill}`,
        }),
      );
    },
    text() {},
    end() {
      return { width, height, children };
    },
  };
}
