import { Svg } from "@react-pdf/renderer";
import { render, type RenderOptions } from "bwip-js";
import { type ComponentProps, createElement, type ReactElement } from "react";
import { reactPdfDrawing } from "./react-pdf-drawing.ts";

export type BarcodeProps = RenderOptions & {
  style?: ComponentProps<typeof Svg>["style"];
};

export function Barcode({ style, ...options }: BarcodeProps): ReactElement {
  const { width, height, children } = render(options, reactPdfDrawing());
  return createElement(
    Svg,
    { width, height, viewBox: `0 0 ${width} ${height}`, style },
    ...children,
  );
}
