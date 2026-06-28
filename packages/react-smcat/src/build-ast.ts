import type { HostNode } from "@render-experiments/reconciler-core";
import type { AstState, AstTransition, SmcatAst } from "./ast.types.ts";

function stringProp(node: HostNode, key: string): string | undefined {
  const value = node.props[key];
  return typeof value === "string" ? value : undefined;
}

export function buildAst(roots: HostNode[]): SmcatAst {
  const states: AstState[] = [];
  const stateIds = new Set<string>();
  const transitions: AstTransition[] = [];

  function visit(node: HostNode, enclosingState: string | undefined): void {
    if (node.type === "state") {
      const id = stringProp(node, "id");
      if (!id) {
        throw new Error("<State> requires an `id` prop.");
      }
      if (!stateIds.has(id)) {
        stateIds.add(id);
        states.push({ id, label: stringProp(node, "label") ?? id });
      }
      for (const child of node.children) {
        visit(child, id);
      }
      return;
    }

    if (node.type === "transition") {
      const from = stringProp(node, "from") ?? enclosingState;
      const to = stringProp(node, "to");
      if (!from) {
        throw new Error("<Transition> outside a <State> requires a `from` prop.");
      }
      if (!to) {
        throw new Error("<Transition> requires a `to` prop.");
      }
      transitions.push({
        from,
        to,
        label: stringProp(node, "event") ?? stringProp(node, "label"),
      });
      return;
    }

    for (const child of node.children) {
      visit(child, enclosingState);
    }
  }

  for (const root of roots) {
    visit(root, undefined);
  }

  for (const transition of transitions) {
    if (!stateIds.has(transition.from)) {
      throw new Error(`Transition references unknown state "${transition.from}".`);
    }
    if (!stateIds.has(transition.to)) {
      throw new Error(`Transition references unknown state "${transition.to}".`);
    }
  }

  return { states, transitions };
}
