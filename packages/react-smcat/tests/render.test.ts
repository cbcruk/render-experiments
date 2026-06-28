import { createElement } from "react";
import { expect, test } from "vite-plus/test";
import { State, StateMachine, Transition } from "../src/components.ts";
import { renderToSvg } from "../src/render.ts";

const machine = createElement(
  StateMachine,
  null,
  createElement(
    State,
    { id: "idle", label: "Idle" },
    createElement(Transition, { to: "running", event: "start" }),
  ),
  createElement(
    State,
    { id: "running", label: "Running" },
    createElement(Transition, { to: "idle", event: "stop" }),
  ),
);

test("emits a well-formed svg root with a viewBox", () => {
  const svg = renderToSvg(machine);

  expect(svg.startsWith("<svg")).toBe(true);
  expect(svg).toContain("</svg>");
  expect(svg).toMatch(/viewBox="0 0 \d+(\.\d+)? \d+(\.\d+)?"/);
});

test("renders one rect per state and the state labels", () => {
  const svg = renderToSvg(machine);

  expect(svg.match(/class="state"/g)).toHaveLength(2);
  expect(svg).toContain(">Idle<");
  expect(svg).toContain(">Running<");
});

test("includes an arrow marker and the transition labels", () => {
  const svg = renderToSvg(machine);

  expect(svg).toContain('id="arrow"');
  expect(svg).toContain(">start<");
  expect(svg).toContain(">stop<");
});

test("escapes angle brackets in labels", () => {
  const svg = renderToSvg(
    createElement(StateMachine, null, createElement(State, { id: "s", label: "<boom>" })),
  );

  expect(svg).toContain("&lt;boom&gt;");
  expect(svg).not.toContain("<boom>");
});
