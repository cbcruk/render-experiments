import { expect, test } from "vite-plus/test";
import { renderToSvg } from "../src/render.ts";

test("emits a well-formed svg root sized to the barcode surface", () => {
  const svg = renderToSvg({ bcid: "qrcode", text: "PING" });

  expect(svg.startsWith("<svg")).toBe(true);
  expect(svg).toContain("</svg>");
  expect(svg).toMatch(/width="\d+(\.\d+)?" height="\d+(\.\d+)?"/);
});

test("a 1D barcode draws bars as <line> elements", () => {
  const svg = renderToSvg({ bcid: "code128", text: "HELLO" });

  expect(svg).toContain("<line");
  expect(svg).not.toContain("<path");
});

test("a 2D matrix draws modules as filled <path> elements following the polygon", () => {
  const svg = renderToSvg({ bcid: "qrcode", text: "HELLO" });

  expect(svg).toContain("<path");
  expect(svg).toMatch(/d="M[\d.,LZ -]+"/);
  expect(svg).not.toContain("<line");
});
