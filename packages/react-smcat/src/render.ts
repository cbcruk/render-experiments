import { buildTree } from "@render-experiments/reconciler-core";
import type { ReactNode } from "react";
import { buildAst } from "./build-ast.ts";
import { layoutAst } from "./layout.ts";
import type { LayoutOptions } from "./layout.types.ts";
import { renderSvg } from "./render-svg.ts";

export function renderToSvg(element: ReactNode, options?: LayoutOptions): string {
  const host = buildTree(element);
  const ast = buildAst(host);
  const layout = layoutAst(ast, options);
  return renderSvg(layout);
}
