import { buildTree } from "@render-experiments/reconciler-core";
import { createElement } from "react";
import { expect, test } from "vite-plus/test";
import { buildAst } from "../src/build-ast.ts";
import { State, StateMachine, Transition } from "../src/components.ts";

function astOf(element: Parameters<typeof buildTree>[0]) {
  return buildAst(buildTree(element));
}

test("resolves a nested transition `from` to the enclosing state", () => {
  const ast = astOf(
    createElement(
      StateMachine,
      null,
      createElement(
        State,
        { id: "idle" },
        createElement(Transition, { to: "running", event: "start" }),
      ),
      createElement(State, { id: "running" }),
    ),
  );

  expect(ast.transitions).toEqual([{ from: "idle", to: "running", label: "start" }]);
});

test("defaults a state label to its id", () => {
  const ast = astOf(createElement(StateMachine, null, createElement(State, { id: "idle" })));

  expect(ast.states).toEqual([{ id: "idle", label: "idle" }]);
});

test("keeps an explicit label", () => {
  const ast = astOf(
    createElement(StateMachine, null, createElement(State, { id: "idle", label: "Idle" })),
  );

  expect(ast.states[0]?.label).toBe("Idle");
});

test("throws when a transition targets an unknown state", () => {
  expect(() =>
    astOf(
      createElement(
        StateMachine,
        null,
        createElement(State, { id: "idle" }, createElement(Transition, { to: "ghost" })),
      ),
    ),
  ).toThrow(/unknown state "ghost"/);
});
