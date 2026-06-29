import type { Layout, LayoutEdge, LayoutNode } from "./layout.types.ts";

const NODE_RADIUS = 8;
const SELF_BULGE = 40;
const BACK_BULGE_BASE = SELF_BULGE + 28;
const BACK_BULGE_STEP = 52;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderNode(node: LayoutNode): string {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  return [
    `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" rx="${NODE_RADIUS}" class="state" />`,
    `<text x="${cx}" y="${cy}" class="state-label">${escapeXml(node.label)}</text>`,
  ].join("");
}

function renderEdgeLabel(label: string | undefined, x: number, y: number): string {
  if (!label) {
    return "";
  }
  return `<text x="${x}" y="${y}" class="edge-label">${escapeXml(label)}</text>`;
}

const LABEL_CHAR_WIDTH = 7;

interface RenderedEdge {
  svg: string;
  right: number;
}

function labelExtent(label: string | undefined, x: number): number {
  return label ? x + label.length * LABEL_CHAR_WIDTH : x;
}

function renderDownEdge(edge: LayoutEdge, source: LayoutNode, target: LayoutNode): RenderedEdge {
  const x1 = source.x + source.width / 2;
  const y1 = source.y + source.height;
  const x2 = target.x + target.width / 2;
  const y2 = target.y;
  const path = `<path d="M${x1},${y1} L${x2},${y2}" class="edge" marker-end="url(#arrow)" />`;
  const labelX = (x1 + x2) / 2 + 6;
  return {
    svg: path + renderEdgeLabel(edge.label, labelX, (y1 + y2) / 2),
    right: labelExtent(edge.label, labelX),
  };
}

function renderBackEdge(
  edge: LayoutEdge,
  source: LayoutNode,
  target: LayoutNode,
  index: number,
): RenderedEdge {
  const x1 = source.x + source.width;
  const y1 = source.y + source.height / 2;
  const x2 = target.x + target.width;
  const y2 = target.y + target.height / 2;
  const controlX = Math.max(x1, x2) + BACK_BULGE_BASE + BACK_BULGE_STEP * index;
  const path = `<path d="M${x1},${y1} C${controlX},${y1} ${controlX},${y2} ${x2},${y2}" class="edge edge-back" marker-end="url(#arrow)" />`;
  const labelX = controlX + 4;
  return {
    svg: path + renderEdgeLabel(edge.label, labelX, (y1 + y2) / 2),
    right: labelExtent(edge.label, labelX),
  };
}

function renderSelfEdge(edge: LayoutEdge, node: LayoutNode): RenderedEdge {
  const x = node.x + node.width;
  const yTop = node.y + node.height * 0.3;
  const yBottom = node.y + node.height * 0.7;
  const controlX = x + SELF_BULGE;
  const path = `<path d="M${x},${yTop} C${controlX},${yTop} ${controlX},${yBottom} ${x},${yBottom}" class="edge edge-self" marker-end="url(#arrow)" />`;
  const labelX = controlX + 4;
  return {
    svg: path + renderEdgeLabel(edge.label, labelX, (yTop + yBottom) / 2),
    right: labelExtent(edge.label, labelX),
  };
}

function renderEdge(
  edge: LayoutEdge,
  nodes: Map<string, LayoutNode>,
  backIndex: number,
): RenderedEdge {
  const source = nodes.get(edge.from);
  const target = nodes.get(edge.to);
  if (!source || !target) {
    return { svg: "", right: 0 };
  }
  switch (edge.kind) {
    case "self":
      return renderSelfEdge(edge, source);
    case "back":
      return renderBackEdge(edge, source, target, backIndex);
    default:
      return renderDownEdge(edge, source, target);
  }
}

const STYLE = `
  .state { fill: #fff; stroke: #1f2937; stroke-width: 1.5; }
  .state-label { fill: #111827; font: 14px sans-serif; text-anchor: middle; dominant-baseline: central; }
  .edge { fill: none; stroke: #1f2937; stroke-width: 1.5; }
  .edge-back { stroke: #2563eb; }
  .edge-self { stroke: #059669; }
  .edge-label { fill: #374151; font: 12px sans-serif; dominant-baseline: central; }
`.trim();

export function renderSvg(layout: Layout): string {
  const nodes = new Map(layout.nodes.map((node) => [node.id, node]));

  let backIndex = 0;
  let right = layout.width;
  const edges = layout.edges
    .map((edge) => {
      const rendered = renderEdge(edge, nodes, edge.kind === "back" ? backIndex++ : 0);
      right = Math.max(right, rendered.right);
      return rendered.svg;
    })
    .join("");
  const states = layout.nodes.map(renderNode).join("");

  const width = Math.max(layout.width, right + 8);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${layout.height}" width="${width}" height="${layout.height}">`,
    `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1f2937" /></marker></defs>`,
    `<style>${STYLE}</style>`,
    edges,
    states,
    `</svg>`,
  ].join("");
}
