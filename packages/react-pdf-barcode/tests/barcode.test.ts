import { Line, Path, Svg } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { expect, test } from "vite-plus/test";
import { Barcode } from "../src/barcode.ts";

function childrenOf(element: ReactElement): ReactElement[] {
  const props = element.props as { children?: ReactElement | ReactElement[] };
  const children = props.children ?? [];
  return Array.isArray(children) ? children : [children];
}

test("Barcode returns an <Svg> sized to the symbol", () => {
  const element = Barcode({ bcid: "qrcode", text: "PING" });
  const props = element.props as { width: number; height: number; viewBox: string };

  expect(element.type).toBe(Svg);
  expect(props.width).toBeGreaterThan(0);
  expect(props.height).toBeGreaterThan(0);
  expect(props.viewBox).toBe(`0 0 ${props.width} ${props.height}`);
});

test("a 1D symbology emits <Line> children, no <Path>", () => {
  const types = childrenOf(Barcode({ bcid: "code128", text: "HELLO" })).map((child) => child.type);

  expect(types.length).toBeGreaterThan(0);
  expect(types.every((type) => type === Line)).toBe(true);
});

test("a 2D matrix emits <Path> children, no <Line>", () => {
  const types = childrenOf(Barcode({ bcid: "qrcode", text: "HELLO" })).map((child) => child.type);

  expect(types.some((type) => type === Path)).toBe(true);
  expect(types.some((type) => type === Line)).toBe(false);
});
