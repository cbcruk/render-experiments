import { expect, test } from "vite-plus/test";
import { measureText } from "../src/measure-text.ts";
import { renderToSvg } from "../src/render.ts";

test("measureText returns real glyph metrics, scaling with string length", () => {
  const one = measureText("M", "Helvetica", 12, 12);
  const many = measureText("MMMMMM", "Helvetica", 12, 12);

  expect(one.width).toBeGreaterThan(0);
  expect(one.ascent).toBeGreaterThan(0);
  expect(many.width).toBeGreaterThan(one.width * 3);
});

test("includetext renders the human-readable text below the bars", () => {
  const svg = renderToSvg({
    bcid: "code128",
    text: "RENDER-EXP",
    includetext: true,
    scale: 3,
    height: 12,
  });

  expect(svg).toContain("<text");
  expect(svg).toContain(">RENDER-EXP<");
});
