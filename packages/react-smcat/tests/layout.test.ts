import { expect, test } from "vite-plus/test";
import type { SmcatAst } from "../src/ast.types.ts";
import { layoutAst } from "../src/layout.ts";

function levelOf(ast: SmcatAst, id: string): number {
  const layout = layoutAst(ast);
  const node = layout.nodes.find((candidate) => candidate.id === id);
  if (!node) {
    throw new Error(`missing node ${id}`);
  }
  return node.level;
}

const chain: SmcatAst = {
  states: [
    { id: "a", label: "a" },
    { id: "b", label: "b" },
    { id: "c", label: "c" },
  ],
  transitions: [
    { from: "a", to: "b" },
    { from: "b", to: "c" },
  ],
};

test("longest-path layering assigns increasing levels along a chain", () => {
  expect(levelOf(chain, "a")).toBe(0);
  expect(levelOf(chain, "b")).toBe(1);
  expect(levelOf(chain, "c")).toBe(2);
});

test("longest path wins over a shortcut edge", () => {
  const ast: SmcatAst = {
    states: chain.states,
    transitions: [...chain.transitions, { from: "a", to: "c" }],
  };

  expect(levelOf(ast, "c")).toBe(2);
});

test("a cycle is cut: the back edge does not push levels and stays intact", () => {
  const ast: SmcatAst = {
    states: chain.states,
    transitions: [...chain.transitions, { from: "c", to: "a" }],
  };
  const layout = layoutAst(ast);

  expect(layout.nodes.find((node) => node.id === "c")?.level).toBe(2);
  expect(layout.nodes.find((node) => node.id === "a")?.level).toBe(0);

  const back = layout.edges.find((edge) => edge.from === "c" && edge.to === "a");
  expect(back?.kind).toBe("back");
  expect(layout.edges).toHaveLength(3);
});

test("a self transition is classified as self", () => {
  const ast: SmcatAst = {
    states: [{ id: "a", label: "a" }],
    transitions: [{ from: "a", to: "a", label: "tick" }],
  };

  expect(layoutAst(ast).edges[0]?.kind).toBe("self");
});

test("nodes on the same level get distinct order indices", () => {
  const ast: SmcatAst = {
    states: [
      { id: "root", label: "root" },
      { id: "left", label: "left" },
      { id: "right", label: "right" },
    ],
    transitions: [
      { from: "root", to: "left" },
      { from: "root", to: "right" },
    ],
  };
  const layout = layoutAst(ast);
  const left = layout.nodes.find((node) => node.id === "left");
  const right = layout.nodes.find((node) => node.id === "right");

  expect(left?.level).toBe(1);
  expect(right?.level).toBe(1);
  expect(left?.order).not.toBe(right?.order);
  expect(left?.x).not.toBe(right?.x);
});
