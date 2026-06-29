import { createRoot } from "@render-experiments/reconciler-core";
import type { ReactNode } from "react";
import { buildAst } from "./build-ast.ts";
import { diffLayout, fullPatch } from "./diff.ts";
import type { SvgPatch } from "./diff.types.ts";
import { layoutAst } from "./layout.ts";
import type { Layout, LayoutOptions } from "./layout.types.ts";
import { renderSvg } from "./render-svg.ts";

export interface LiveUpdate {
  svg: string;
  layout: Layout;
  patch: SvgPatch;
}

export interface LiveDiagram {
  update(element: ReactNode): LiveUpdate;
  unmount(): void;
}

export function createLiveDiagram(options?: LayoutOptions): LiveDiagram {
  const root = createRoot();
  let previous: Layout | null = null;

  return {
    update(element): LiveUpdate {
      const host = root.render(element);
      const layout = layoutAst(buildAst(host), options);
      const patch = previous ? diffLayout(previous, layout) : fullPatch(layout);
      previous = layout;
      return { svg: renderSvg(layout), layout, patch };
    },
    unmount(): void {
      root.unmount();
      previous = null;
    },
  };
}
