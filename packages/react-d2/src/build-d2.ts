import { TEXT_NODE_TYPE, type HostNode } from "@render-experiments/reconciler-core";

interface CollectedConnection {
  from: string;
  to: string;
  label?: string;
  direction: string;
}

const SAFE_TOKEN = /^[\w -]+$/;

function quoteIfNeeded(value: string): string {
  return SAFE_TOKEN.test(value) ? value : JSON.stringify(value);
}

function formatPath(path: string, scope: string[]): string {
  const segments = path
    .split(".")
    .map((segment) => segment.trim())
    .filter(Boolean);
  return [...scope, ...segments].map(quoteIfNeeded).join(".");
}

function stringProp(node: HostNode, key: string): string | undefined {
  const value = node.props[key];
  return typeof value === "string" ? value : undefined;
}

function requireId(node: HostNode): string {
  const id = stringProp(node, "id");
  if (!id) {
    throw new Error(`<${node.type}> requires an \`id\` prop.`);
  }
  return id;
}

function declarationHeader(node: HostNode): string {
  const id = quoteIfNeeded(requireId(node));
  const label = stringProp(node, "label");
  return label ? `${id}: ${quoteIfNeeded(label)}` : id;
}

function rawText(node: HostNode): string {
  return node.children
    .filter((child) => child.type === TEXT_NODE_TYPE)
    .map((child) => (typeof child.props.text === "string" ? child.props.text : ""))
    .join("");
}

export function buildD2(roots: HostNode[]): string {
  const connections: CollectedConnection[] = [];

  function emit(node: HostNode, scope: string[], indent: number): string[] {
    const pad = "  ".repeat(indent);

    switch (node.type) {
      case "shape": {
        const header = declarationHeader(node);
        const shape = stringProp(node, "shape");
        if (shape) {
          return [`${pad}${header} {`, `${pad}  shape: ${shape}`, `${pad}}`];
        }
        return [`${pad}${header}`];
      }

      case "container": {
        const id = requireId(node);
        const childScope = [...scope, id];
        const childLines = node.children.flatMap((child) => emit(child, childScope, indent + 1));
        return [`${pad}${declarationHeader(node)} {`, ...childLines, `${pad}}`];
      }

      case "connection": {
        const from = stringProp(node, "from");
        const to = stringProp(node, "to");
        if (!from || !to) {
          throw new Error("<Connection> requires both `from` and `to` props.");
        }
        connections.push({
          from: formatPath(from, scope),
          to: formatPath(to, scope),
          label: stringProp(node, "label"),
          direction: stringProp(node, "direction") ?? "->",
        });
        return [];
      }

      case "raw": {
        return rawText(node)
          .split("\n")
          .map((line) => (line.length > 0 ? pad + line : line));
      }

      default:
        return node.children.flatMap((child) => emit(child, scope, indent));
    }
  }

  const declarations = roots.flatMap((root) => emit(root, [], 0));
  const connectionLines = connections.map((connection) => {
    const base = `${connection.from} ${connection.direction} ${connection.to}`;
    return connection.label ? `${base}: ${quoteIfNeeded(connection.label)}` : base;
  });

  return [...declarations, ...connectionLines].join("\n");
}
