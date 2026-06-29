# render-experiments

Renderer experiments that share one idea: **a primitive-command sink**. An
engine emits primitive operations; a swappable backend realizes them onto an
arbitrary target. `react-reconciler`'s host config and `bwip-js`'s
`DrawingContext` are two faces of the same pattern — the only difference is
_who emits the commands_.

See [DESIGN.md](DESIGN.md) for the full rationale, including when a custom
`react-reconciler` renderer is worth it and when a plain component is more honest.

## Packages

| package                                           | what it is                                                  | sink boundary                       |
| ------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------- |
| [`reconciler-core`](packages/reconciler-core)     | shared `react-reconciler` host config → plain host tree     | host config                         |
| [`react-smcat`](packages/react-smcat)             | state-machine components → our own layered SVG              | smcat AST                           |
| [`react-d2`](packages/react-d2)                   | diagram components → D2 source text (WASM lays out/renders) | D2 text                             |
| [`bwip-render`](packages/bwip-render)             | custom `bwip-js` `DrawingContext` backends (no reconciler)  | DrawingContext                      |
| [`react-pdf-barcode`](packages/react-pdf-barcode) | `<Barcode>` leaf for `@react-pdf/renderer`                  | DrawingContext → react-pdf elements |

### reconciler-core

`buildTree(element)` reconciles a React element into a plain
`{ type, props, children }` host tree, synchronously. `createRoot()` keeps a
persistent root for incremental reconciliation across renders. smcat and d2
both consume this; only the _serializer_ differs.

### react-smcat

```tsx
import { StateMachine, State, Transition, renderToSvg } from "@render-experiments/react-smcat";

const svg = renderToSvg(
  <StateMachine>
    <State id="idle">
      <Transition to="running" event="start" />
    </State>
    <State id="running">
      <Transition to="idle" event="stop" />
    </State>
  </StateMachine>,
);
```

Layout is ours (longest-path layering + a barycenter pass), so partial updates
pay off: `createLiveDiagram().update(element)` returns an `SvgPatch` that, for a
label-only change, contains a single relabel op with no layout reflow.

### react-d2

```tsx
import {
  Diagram,
  Container,
  Shape,
  Connection,
  buildD2,
  renderToSvg,
} from "@render-experiments/react-d2";

const tree = (
  <Diagram>
    <Container id="network" label="Network">
      <Shape id="cell" label="Cell Tower" />
      <Connection from="cell" to="server.api" />
    </Container>
  </Diagram>
);

const source = buildD2(/* host tree */); // "network: Network { ... }\nnetwork.cell -> ..."
const svg = await renderToSvg(tree); // delegates layout + render to @terrastruct/d2 (WASM)
```

We are a _compiler frontend_: container nesting maps 1:1 to D2 scopes, and
connections resolve against the current container path into absolute dotted
paths. `<Raw>` is the escape hatch for vars/classes/imports.

### bwip-render

```ts
import { renderToSvg, renderToPdf, renderToCommands } from "@render-experiments/bwip-render";

const svg = renderToSvg({ bcid: "qrcode", text: "PING" });
const pdf = await renderToPdf({ bcid: "code128", text: "ORDER-42", includetext: true });
const ops = renderToCommands({ bcid: "qrcode", text: "PING" }); // the raw primitive stream
```

Three `DrawingContext` backends behind the same `bwip-js` drawing layer:
`recordingDrawing` (captures the op stream as data), `svgDrawing`, and the
pdf-lib `createPdfDrawing` / `createPdfPageDrawing` (the latter draws into an
existing page at an offset — label sheets, invoices).

### react-pdf-barcode

```tsx
import { Document, Page } from "@react-pdf/renderer";
import { Barcode } from "@render-experiments/react-pdf-barcode";

const doc = (
  <Document>
    <Page>
      <Barcode bcid="qrcode" text="https://viteplus.dev" scale={3} />
    </Page>
  </Document>
);
```

The same sink, retargeted: a `bwip-js` `DrawingContext` that emits
`@react-pdf/renderer` `<Path>`/`<Line>` elements, wrapped in `<Svg>` so the
barcode embeds as a native vector inside a react-pdf layout.

## Commands

This is a [Vite+](https://viteplus.dev) pnpm workspace; the CLI is `vp`.

- `vp install` — install
- `vp test` — run all package tests (vitest)
- `vp check` — format, lint, and type check
- `vp run -r build` — build every package (optional; packages are consumed from source)

Renderer output is verified by rasterizing it and inspecting — e.g.
`qlmanage -t -s 800 -o out diagram.svg` or `pdftoppm -png -r 90 out.pdf img`.
