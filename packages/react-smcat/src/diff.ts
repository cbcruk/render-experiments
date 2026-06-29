import type { Layout, LayoutEdge } from "./layout.types.ts";
import type { SvgPatch, SvgPatchOp } from "./diff.types.ts";

export function edgeKey(edge: Pick<LayoutEdge, "from" | "to">): string {
  return `${edge.from} ${edge.to}`;
}

function edgeChanged(a: LayoutEdge, b: LayoutEdge): boolean {
  return a.kind !== b.kind || a.label !== b.label;
}

export function fullPatch(layout: Layout): SvgPatch {
  const ops: SvgPatchOp[] = [
    ...layout.nodes.map((node): SvgPatchOp => ({ type: "node-added", node })),
    ...layout.edges.map((edge): SvgPatchOp => ({ type: "edge-added", key: edgeKey(edge), edge })),
  ];
  return { ops };
}

export function diffLayout(previous: Layout, next: Layout): SvgPatch {
  const ops: SvgPatchOp[] = [];

  const prevNodes = new Map(previous.nodes.map((node) => [node.id, node]));
  const nextNodes = new Map(next.nodes.map((node) => [node.id, node]));

  for (const id of prevNodes.keys()) {
    if (!nextNodes.has(id)) {
      ops.push({ type: "node-removed", id });
    }
  }

  for (const node of next.nodes) {
    const before = prevNodes.get(node.id);
    if (!before) {
      ops.push({ type: "node-added", node });
      continue;
    }
    if (before.x !== node.x || before.y !== node.y) {
      ops.push({ type: "node-moved", id: node.id, x: node.x, y: node.y });
    }
    if (before.label !== node.label) {
      ops.push({ type: "node-relabeled", id: node.id, label: node.label });
    }
  }

  const prevEdges = new Map(previous.edges.map((edge) => [edgeKey(edge), edge]));
  const nextEdges = new Map(next.edges.map((edge) => [edgeKey(edge), edge]));

  for (const key of prevEdges.keys()) {
    if (!nextEdges.has(key)) {
      ops.push({ type: "edge-removed", key });
    }
  }

  for (const [key, edge] of nextEdges) {
    const before = prevEdges.get(key);
    if (!before) {
      ops.push({ type: "edge-added", key, edge });
    } else if (edgeChanged(before, edge)) {
      ops.push({ type: "edge-changed", key, edge });
    }
  }

  return { ops };
}
