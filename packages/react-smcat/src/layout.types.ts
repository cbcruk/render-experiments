export type EdgeKind = "down" | "back" | "self";

export interface LayoutNode {
  id: string;
  label: string;
  level: number;
  order: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutEdge {
  from: string;
  to: string;
  label?: string;
  kind: EdgeKind;
}

export interface Layout {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  width: number;
  height: number;
}

export interface LayoutOptions {
  nodeWidth: number;
  nodeHeight: number;
  horizontalGap: number;
  verticalGap: number;
  padding: number;
}

export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  nodeWidth: 120,
  nodeHeight: 44,
  horizontalGap: 40,
  verticalGap: 60,
  padding: 24,
};
