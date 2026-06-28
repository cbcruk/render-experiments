import { buildTree } from "@render-experiments/reconciler-core";
import { createElement } from "react";
import { expect, test } from "vite-plus/test";
import { buildD2 } from "../src/build-d2.ts";
import { Connection, Container, Diagram, Raw, Shape } from "../src/components.ts";

function d2Of(element: Parameters<typeof buildTree>[0]): string {
  return buildD2(buildTree(element));
}

test("emits a labeled leaf shape", () => {
  const source = d2Of(
    createElement(Diagram, null, createElement(Shape, { id: "idle", label: "Idle" })),
  );

  expect(source).toBe("idle: Idle");
});

test("emits a shape type as a nested block", () => {
  const source = d2Of(
    createElement(Diagram, null, createElement(Shape, { id: "db", shape: "cylinder" })),
  );

  expect(source).toBe("db {\n  shape: cylinder\n}");
});

test("nests containers 1:1 with the jsx tree", () => {
  const source = d2Of(
    createElement(
      Diagram,
      null,
      createElement(
        Container,
        { id: "network", label: "Network" },
        createElement(Shape, { id: "server" }),
      ),
    ),
  );

  expect(source).toBe("network: Network {\n  server\n}");
});

test("resolves a connection inside a container to an absolute path", () => {
  const source = d2Of(
    createElement(
      Diagram,
      null,
      createElement(
        Container,
        { id: "network" },
        createElement(Shape, { id: "a" }),
        createElement(Shape, { id: "b" }),
        createElement(Connection, { from: "a", to: "b", label: "sync" }),
      ),
    ),
  );

  expect(source).toBe(["network {", "  a", "  b", "}", "network.a -> network.b: sync"].join("\n"));
});

test("resolves a dotted relative path against the current scope", () => {
  const source = d2Of(
    createElement(
      Diagram,
      null,
      createElement(
        Container,
        { id: "network" },
        createElement(Connection, { from: "cell.tower", to: "server.api" }),
      ),
    ),
  );

  expect(source).toContain("network.cell.tower -> network.server.api");
});

test("emits connections after declarations at the root, honoring direction", () => {
  const source = d2Of(
    createElement(
      Diagram,
      null,
      createElement(Shape, { id: "a" }),
      createElement(Shape, { id: "b" }),
      createElement(Connection, { from: "a", to: "b", direction: "<->" }),
    ),
  );

  expect(source).toBe("a\nb\na <-> b");
});

test("passes raw d2 through as an escape hatch", () => {
  const source = d2Of(
    createElement(Diagram, null, createElement(Raw, null, "vars: {\n  primary: blue\n}")),
  );

  expect(source).toBe("vars: {\n  primary: blue\n}");
});

test("quotes ids and labels with special characters", () => {
  const source = d2Of(
    createElement(Diagram, null, createElement(Shape, { id: "a.b", label: "x: y" })),
  );

  expect(source).toBe('"a.b": "x: y"');
});
