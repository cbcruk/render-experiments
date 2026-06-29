import type { LayoutEdge, LayoutNode } from "./layout.types.ts";

export type SvgPatchOp =
  | { type: "node-added"; node: LayoutNode }
  | { type: "node-removed"; id: string }
  | { type: "node-moved"; id: string; x: number; y: number }
  | { type: "node-relabeled"; id: string; label: string }
  | { type: "edge-added"; key: string; edge: LayoutEdge }
  | { type: "edge-removed"; key: string }
  | { type: "edge-changed"; key: string; edge: LayoutEdge };

export interface SvgPatch {
  ops: SvgPatchOp[];
}
