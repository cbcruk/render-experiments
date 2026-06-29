import type { DrawingContext } from "bwip-js";
import type { DrawCommand } from "./drawing.types.ts";
import { measureText } from "./measure-text.ts";

export function recordingDrawing(): DrawingContext<DrawCommand[]> {
  const commands: DrawCommand[] = [];

  return {
    scale() {
      return null;
    },
    measure(str, font, fwidth, fheight) {
      return measureText(str, font, fwidth, fheight);
    },
    init(width, height) {
      commands.push({ op: "init", width, height });
    },
    line(x0, y0, x1, y1, lw, rgb) {
      commands.push({ op: "line", x0, y0, x1, y1, lw, rgb });
    },
    polygon(pts) {
      commands.push({ op: "polygon", pts: pts.map(([x, y]) => [x, y]) });
    },
    hexagon(pts) {
      commands.push({ op: "hexagon", pts });
    },
    ellipse(x, y, rx, ry, ccw) {
      commands.push({ op: "ellipse", x, y, rx, ry, ccw });
    },
    fill(rgb) {
      commands.push({ op: "fill", rgb });
    },
    text(x, y, str, rgb, font) {
      commands.push({ op: "text", x, y, str, rgb, font });
    },
    end() {
      return commands;
    },
  };
}
