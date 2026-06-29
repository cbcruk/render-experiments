# render-experiments

Three renderer experiments — plus the shared infra they sit on and one
integration — that share a single idea: **a primitive-command sink**. An engine
emits primitive operations; a swappable backend realizes them onto an arbitrary
target. `react-reconciler`'s host config and bwip-js's `DrawingContext` are two
faces of the same pattern — the only difference is _who emits the commands_.

## The core question (decides whether each project is worth a custom renderer)

1. Is there a **tree** to reconcile?
2. Does **partial update** of that tree actually save output cost?

| package           | tree?                | partial-update payoff             | reconciler value                              |
| ----------------- | -------------------- | --------------------------------- | --------------------------------------------- |
| react-smcat       | yes (graph)          | yes (we own the layout)           | clear — and now exercised by a live diff      |
| react-d2          | yes (container tree) | weak (text → WASM full recompile) | ambiguous                                     |
| bwip-render       | no (flat options)    | —                                 | not a reconciler case; it's a _command sink_  |
| react-pdf-barcode | no (sink → elements) | —                                 | same sink, retargeted to react-pdf primitives |

Do not reach for `react-reconciler` by default. Use it only when (1) and (2) hold.
For static "tree → string" generation a plain function component composing children
is lighter and more honest.

## Packages

### packages/reconciler-core

Shared `react-reconciler` (0.29.x) host config. `buildTree(element)` reconciles a
React element into a plain `{ type, props, children }` host tree, synchronously.
`createRoot()` keeps a **persistent** root so successive `render(element)` calls
reconcile incrementally (the seam react-smcat's live update sits on). Only
`createInstance` / `appendChild` / `insertBefore` / `removeChild` / `commitUpdate`
carry real logic; the rest (`prepareScopeUpdate`, `getInstanceFromScope`, …) are
no-ops the version demands. smcat and d2 both consume this; only the _serializer_ differs.

- nodenext can't resolve `react-reconciler/constants` types (the package has no
  `exports` map) — a local ambient `declare module` fixes it. Runtime is fine.

### packages/react-smcat

`<StateMachine>/<State>/<Transition>` → host tree → smcat AST → layered layout → SVG.

- Layout is OURS (longest-path layering), so reconciler value is clear.
- Cycle safety: detect back edges with a `visiting` set during DFS and exclude them
  from level propagation only — the graph stays intact, just the cycle is cut.
- Same-level ordering: one barycenter pass against parent x-index.
- Edge kinds: `down` (straight), `back` (sideways bezier, bulges staggered so labels
  don't collide), `self` (loop).
- **Live update**: `createLiveDiagram().update(element)` reconciles via `createRoot`,
  re-lays out, and returns an `SvgPatch` diffing previous vs next layout. A label-only
  change yields a single `node-relabeled` op (no reflow); topology changes emit
  add/remove/move ops. This is the partial-update payoff made concrete.

### packages/react-d2

`<Diagram>/<Container>/<Shape>/<Connection>/<Raw>` → host tree → **D2 source text** →
`@terrastruct/d2` (WASM) compiles + lays out + renders SVG. We are a _compiler frontend_;
layout/render are delegated, which is why reconciler ROI is ambiguous here.

- `buildD2(hostTree)` is the owned core (unit-tested); `renderToSvg`/`compileD2` lazy-import
  the WASM and kept out of the standing test suite.
- Container nesting maps 1:1 to the JSX tree (D2's `a.b.c` scope = parent/child).
- **Connection scope**: resolve `from`/`to` against the current container path while
  walking; emit absolute paths (`network.cell tower.satellites -> …`). A path stack does it.
- Meta features (vars, classes, glob, @import) are NOT declarative tree nodes — absorb
  them into React components/props, or use the `<Raw>` escape hatch. Don't mirror D2 1:1.
- `@terrastruct/d2` runs in Node (verified: text → SVG). dagre/ELK layouts run client-side;
  only TALA needs an API call. API: `new D2()` → `compile(src, { options: { layout } })` →
  `render(result.diagram, result.renderOptions)` (compile's 2nd arg nests under `.options`).

### packages/bwip-render

Custom `bwip-js` `DrawingContext` backends. bwip is TWO layers:

- **Output layer** = a finished barcode = a _leaf primitive_. Wrong place for a reconciler.
- **Drawing layer** = `bwipjs.render(opts, drawing)` where `drawing` is the swappable sink.
  `drawingCanvas` / `drawingSVG` are just two built-in backends. Build others here.

Backends shipped: `recordingDrawing` (captures the primitive op stream as `DrawCommand[]`),
`svgDrawing`, and `createPdfDrawing` / `createPdfPageDrawing` (pdf-lib). Convenience
wrappers: `renderToCommands` / `renderToSvg` / `renderToPdf`.

Verified facts about the drawing layer (do not re-derive):

- bwip pre-scales coordinates: `scale(2,2)` but `init` and op coords are already in pixels.
  So `scale()` should `return null` (we don't transform).
- Origin is **top-left, y-down** (canvas/SVG convention).
- 1D symbologies (code128, ean13) emit `line` (vertical bars); 2D matrix (qr, datamatrix,
  aztec) emit `polygon` (filled modules); maxicode uses `hexagon`; some use `ellipse`.
- **Never bbox-fill a `polygon`** — bwip merges adjacent modules into rectilinear polygons,
  so a bbox breaks them. Follow the actual path.
- Human-readable text (`includetext`) needs real glyph metrics in `measure()`, else it
  mis-centers. Use bwip-js `FontLib.getglyph` (shared `measureText`). GOTCHA: `FontLib` is
  only on bwip-js's **default** export, not a named export — `import bwipjs from "bwip-js"`,
  then `bwipjs.FontLib`. Only matters once text is actually drawn.

`createPdfDrawing` (pdf-lib backend) gotchas:

- pdf-lib is async (create/embedFont/save) but bwip drives drawing synchronously →
  build doc/font in an async factory, draw synchronously, `return doc.save()` from `end()`.
  bwip's `render` honors `DrawingContext<Promise<T>>`, so the call returns a Promise.
- PDF is **bottom-left origin** → flip Y. `drawSvgPath` reads path coords y-down and
  places origin at `{x,y}`, so origin `(margin, margin+H)` lines content up automatically.
  All primitives (incl. bars) route through `drawSvgPath` so this one flip is uniform.
- `drawSvgPath`: `color` is the FILL, set `borderWidth: 0` to avoid a stroke.
- StandardFont Helvetica is WinAnsi — it CANNOT encode chars like `→` (U+2192). `toWinAnsi`
  sanitizes drawn text to ASCII; embed a Unicode font if you need more.
- Multi-draw: `createPdfPageDrawing({ page, font, ox, oyTop })` draws into an EXISTING page
  at an offset (no `addPage`), enabling label sheets / invoices.

### packages/react-pdf-barcode

`<Barcode>` leaf for `@react-pdf/renderer`. The same command-sink thesis, retargeted:
`reactPdfDrawing()` is a `bwip-js` `DrawingContext` that emits react-pdf `<Path>`/`<Line>`
elements instead of issuing pdf-lib calls; `<Barcode>` wraps them in `<Svg>` so a barcode
embeds as a native vector inside a react-pdf layout (verified via `renderToBuffer`).
react-pdf's Svg `<Text>` has no typed `fontSize`, so `includetext` labels are best authored
as sibling `<Text>` for now (the sink's `text` op is a no-op there).

## Stack

- TypeScript, React 18, react-reconciler 0.29.x
- @terrastruct/d2 (WASM) 0.1.x, bwip-js 4.x, pdf-lib, @react-pdf/renderer 4.x
- Toolchain: Vite+ (`vp`) pnpm workspace · build `vp pack` (tsdown) · test vitest

## Commands

- `vp install` — install
- `vp test` — run all package tests
- `vp check` — format, lint, type check
- `vp run -r build` — build every package (optional; packages are consumed from `./src`)
- Visual check for renderers: rasterize SVG/PDF and inspect. On this machine only
  `qlmanage -t -s 800 -o out file.svg` is available (handles SVG **and** PDF); elsewhere
  `pdftoppm -png -r 90 out.pdf img` or `rsvg-convert`.

## Hard rules

- Don't add `react-reconciler` to bwip-render — it's a command sink, not a tree.
- Don't bbox-fill bwip polygons.
- Keep layout backends swappable behind the AST (smcat) / D2 text (d2) boundary.
- When a renderer's output is "tree → string", prefer a plain component over a reconciler
  unless ref/context/Suspense or live partial updates are actually needed.

## Status

All five packages are built and verified (rasterized output, 44 tests, `vp check` clean).
Follow-ups done: smcat live-update (layout-diff `SvgPatch`), react-pdf-barcode, bwip text
centering, smcat back-edge label spacing, and a workspace-root cleanup. Open ideas: a
real DOM/browser host that applies `SvgPatch` incrementally; a Unicode font for PDF text;
react-pdf `includetext` once the Svg `<Text>` typing allows a font size.
