import { createElement } from "react";
import { expect, test } from "vite-plus/test";
import { State, StateMachine, Transition } from "../src/components.ts";
import { createLiveDiagram } from "../src/live.ts";

function machine(runningLabel: string, extra = false) {
  return createElement(
    StateMachine,
    null,
    createElement(
      State,
      { id: "idle" },
      createElement(Transition, { to: "running", event: "start" }),
    ),
    createElement(
      State,
      { id: "running", label: runningLabel },
      extra ? createElement(Transition, { to: "done", event: "finish" }) : null,
    ),
    extra ? createElement(State, { id: "done" }) : null,
  );
}

test("first update is a full patch covering every node and edge", () => {
  const diagram = createLiveDiagram();
  const { patch } = diagram.update(machine("Running"));

  const added = patch.ops.filter((op) => op.type === "node-added");
  const edges = patch.ops.filter((op) => op.type === "edge-added");
  expect(added).toHaveLength(2);
  expect(edges).toHaveLength(1);
  diagram.unmount();
});

test("a label-only change patches just that text, with no layout reflow", () => {
  const diagram = createLiveDiagram();
  diagram.update(machine("Running"));
  const { patch } = diagram.update(machine("Active"));

  expect(patch.ops).toEqual([{ type: "node-relabeled", id: "running", label: "Active" }]);
  diagram.unmount();
});

test("an identical re-render produces an empty patch", () => {
  const diagram = createLiveDiagram();
  diagram.update(machine("Running"));
  const { patch } = diagram.update(machine("Running"));

  expect(patch.ops).toEqual([]);
  diagram.unmount();
});

test("adding a state reflows: new node, new edge, and a moved node", () => {
  const diagram = createLiveDiagram();
  diagram.update(machine("Running"));
  const { patch } = diagram.update(machine("Running", true));

  const types = patch.ops.map((op) => op.type);
  expect(types).toContain("node-added");
  expect(types).toContain("edge-added");
  expect(patch.ops.some((op) => op.type === "node-added" && op.node.id === "done")).toBe(true);
  diagram.unmount();
});

test("removing topology emits removals", () => {
  const diagram = createLiveDiagram();
  diagram.update(machine("Running", true));
  const { patch } = diagram.update(machine("Running"));

  const types = patch.ops.map((op) => op.type);
  expect(types).toContain("node-removed");
  expect(types).toContain("edge-removed");
  diagram.unmount();
});
