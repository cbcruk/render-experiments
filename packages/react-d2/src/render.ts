import { buildTree } from "@render-experiments/reconciler-core";
import type { ReactNode } from "react";
import { buildD2 } from "./build-d2.ts";

export interface RenderToSvgOptions {
  layout?: "dagre" | "elk";
  sketch?: boolean;
  themeID?: number;
  pad?: number;
}

export async function compileD2(source: string, options: RenderToSvgOptions = {}): Promise<string> {
  const { D2 } = await import("@terrastruct/d2");
  const d2 = new D2();
  const result = await d2.compile(source, {
    options: {
      layout: options.layout ?? "dagre",
      sketch: options.sketch,
      themeID: options.themeID,
      pad: options.pad,
    },
  });
  return d2.render(result.diagram, result.renderOptions);
}

export async function renderToSvg(
  element: ReactNode,
  options: RenderToSvgOptions = {},
): Promise<string> {
  return compileD2(buildD2(buildTree(element)), options);
}
