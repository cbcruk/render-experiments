import { expect, test } from "vite-plus/test";
import { recordingDrawing } from "../src/recording-drawing.ts";
import { renderToCommands } from "../src/render.ts";

test("scale returns null so bwip's pre-scaled pixel coords pass through untouched", () => {
  expect(recordingDrawing().scale(2, 2)).toBeNull();
});

test("init reports a non-empty surface", () => {
  const commands = renderToCommands({ bcid: "qrcode", text: "PING" });
  const init = commands.find((command) => command.op === "init");

  expect(init).toBeDefined();
  expect(init?.op === "init" && init.width > 0 && init.height > 0).toBe(true);
});

test("a 1D symbology (code128) emits vertical bars as `line` ops, never polygons", () => {
  const ops = new Set(renderToCommands({ bcid: "code128", text: "HELLO" }).map((c) => c.op));

  expect(ops.has("line")).toBe(true);
  expect(ops.has("polygon")).toBe(false);
});

test("a 2D matrix (qrcode) emits filled modules as `polygon` ops, never lines", () => {
  const ops = new Set(renderToCommands({ bcid: "qrcode", text: "HELLO" }).map((c) => c.op));

  expect(ops.has("polygon")).toBe(true);
  expect(ops.has("line")).toBe(false);
});

test("polygons carry real multi-point paths, not a single bbox rectangle", () => {
  const polygons = renderToCommands({ bcid: "qrcode", text: "HELLO" }).filter(
    (command) => command.op === "polygon",
  );

  expect(polygons.length).toBeGreaterThan(0);
  for (const polygon of polygons) {
    if (polygon.op === "polygon") {
      expect(polygon.pts.length).toBeGreaterThanOrEqual(4);
    }
  }
});
