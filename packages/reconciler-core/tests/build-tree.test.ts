import { createElement } from "react";
import { expect, test } from "vite-plus/test";
import { buildTree, TEXT_NODE_TYPE } from "../src/index.ts";

test("reconciles a single host element with props", () => {
  const tree = buildTree(createElement("state", { id: "idle" }));

  expect(tree).toEqual([{ type: "state", props: { id: "idle" }, children: [] }]);
});

test("strips the children prop off host nodes", () => {
  const tree = buildTree(createElement("state", { id: "idle" }, createElement("label", null)));

  expect(tree[0]?.props).toEqual({ id: "idle" });
});

test("nests children in source order", () => {
  const tree = buildTree(
    createElement(
      "machine",
      null,
      createElement("state", { id: "a" }),
      createElement("state", { id: "b" }),
      createElement("state", { id: "c" }),
    ),
  );

  expect(tree[0]?.children.map((child) => child.props.id)).toEqual(["a", "b", "c"]);
});

test("emits text content as a text node", () => {
  const tree = buildTree(createElement("label", null, "Idle"));

  expect(tree[0]?.children).toEqual([
    { type: TEXT_NODE_TYPE, props: { text: "Idle" }, children: [] },
  ]);
});

test("reconciles function components into host output", () => {
  function State({ id }: { id: string }): ReturnType<typeof createElement> {
    return createElement("state", { id });
  }

  const tree = buildTree(createElement("machine", null, createElement(State, { id: "running" })));

  expect(tree).toEqual([
    {
      type: "machine",
      props: {},
      children: [{ type: "state", props: { id: "running" }, children: [] }],
    },
  ]);
});
