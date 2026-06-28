# render-experiments

Three renderer experiments that share one idea: **a primitive-command sink**.
An engine emits primitive operations; a swappable backend realizes them onto an
arbitrary target. `react-reconciler`'s host config and bwip-js's `DrawingContext`
are two faces of the same pattern — the only difference is _who emits the commands_.

## The core question (decides whether each project is worth a custom renderer)

1. Is there a **tree** to reconcile?
2. Does **partial update** of that tree actually save output cost?

| package     | tree?                | partial-update payoff             | reconciler value                             |
| ----------- | -------------------- | --------------------------------- | -------------------------------------------- |
| react-smcat | yes (graph)          | yes (we own the layout)           | clear                                        |
| react-d2    | yes (container tree) | weak (text → WASM full recompile) | ambiguous                                    |
| bwip-render | no (flat options)    | —                                 | not a reconciler case; it's a _command sink_ |

Do not reach for `react-reconciler` by default. Use it only when (1) and (2) hold.
For static "tree → string" generation a plain function component composing children
is lighter and more honest.

## Packages

### packages/reconciler-core

Shared `react-reconciler` (0.29.x) host config. `buildTree(element)` reconciles a
React element into a plain `{ type, props, children }` host tree, synchronously.
Only `createInstance` / `appendChild` / `insertBefore` / `removeChild` / `commitUpdate`
carry real logic; the rest (`prepareScopeUpdate`, `getInstanceFromScope`, …) are
no-ops the version demands. smcat and d2 both consume this; only the _serializer_ differs.

### packages/react-smcat

`<StateMachine>/<State>/<Transition>` → host tree → smcat AST → layered layout → SVG.

- Layout is OURS (longest-path layering), so reconciler value is clear.
- Cycle safety: detect back edges with a `visiting` set during DFS and exclude them
  from level propagation only — the graph stays intact, just the cycle is cut.
- Same-level ordering: one barycenter pass against parent x-index.
- Edge kinds: `down` (straight), `back` (sideways bezier), `self` (loop).

### packages/react-d2

`<Diagram>/<Container>/<Shape>/<Connection>` → host tree → **D2 source text** →
`@terrastruct/d2` (WASM) compiles + lays out + renders SVG. We are a _compiler frontend_;
layout/render are delegated, which is why reconciler ROI is ambiguous here.

- Container nesting maps 1:1 to the JSX tree (D2's `a.b.c` scope = parent/child).
- **Connection scope**: resolve `from`/`to` against the current container path while
  walking; emit absolute paths (`network.cell tower.satellites -> …`). A path stack does it.
- Meta features (vars, classes, glob, @import) are NOT declarative tree nodes — absorb
  them into React components/props, or expose a raw-D2 escape hatch. Don't mirror D2 1:1.
- `@terrastruct/d2` runs in Node (verified: text → SVG). dagre/ELK layouts run client-side;
  only TALA needs an API call.

### packages/bwip-render

Custom `bwip-js` `DrawingContext` backends. bwip is TWO layers:

- **Output layer** = a finished barcode = a _leaf primitive_. Wrong place for a reconciler.
- **Drawing layer** = `bwipjs.render(opts, drawing)` where `drawing` is the swappable sink.
  `drawingCanvas` / `drawingSVG` are just two built-in backends. Build others here.

Verified facts about the drawing layer (do not re-derive):

- bwip pre-scales coordinates: `scale(2,2)` but `init` and op coords are already in pixels.
  So `scale()` should `return null` (we don't transform).
- Origin is **top-left, y-down** (canvas/SVG convention).
- 1D symbologies (code128, ean13) emit `line` (vertical bars); 2D matrix (qr, datamatrix,
  aztec) emit `polygon` (filled modules); maxicode uses `hexagon`; some use `ellipse`.
- **Never bbox-fill a `polygon`** — bwip merges adjacent modules into rectilinear polygons,
  so a bbox breaks them. Follow the actual path.

bwip-render/pdf (pdf-lib backend) gotchas:

- pdf-lib is async (create/embedFont/save) but bwip drives drawing synchronously →
  build doc/font in an async factory, draw synchronously, `return doc.save()` from `end()`.
  bwip's `render` honors `DrawingContext<Promise<T>>`, so the call returns a Promise.
- PDF is **bottom-left origin** → flip Y. `drawSvgPath` happens to read path coords y-down
  and place origin at `{x,y}`, so origin `(margin, H+margin)` makes it line up automatically.
- `drawSvgPath`: `color` is the FILL, set `borderWidth: 0` to avoid a stroke.
- StandardFont Helvetica is WinAnsi — it CANNOT encode chars like `→` (U+2192). Use ASCII
  in drawn text, or embed a Unicode font.
- Multi-draw: a `barcodeDrawing({ page, font, ox, oyTop, pageH })` variant draws into an
  EXISTING page at an offset (no `addPage`), enabling label sheets / invoices.

## Stack

- TypeScript, React 18, react-reconciler 0.29.x
- @terrastruct/d2 (WASM), bwip-js 4.x, pdf-lib
- Build: tsup (or vite lib mode) · Test: vitest · pnpm workspaces

## Commands

<!-- fill in once package.json scripts exist; Claude should verify changes with these -->

- `pnpm i` — install
- `pnpm -r build` — build all packages
- `pnpm -r test` — run tests
- Visual check for renderers: rasterize SVG/PDF and inspect (e.g. `pdftoppm -png -r 90 out.pdf img`)

## Hard rules

- Don't add `react-reconciler` to bwip-render — it's a command sink, not a tree.
- Don't bbox-fill bwip polygons.
- Keep layout backends swappable behind the AST (smcat) / D2 text (d2) boundary.
- When a renderer's output is "tree → string", prefer a plain component over a reconciler
  unless ref/context/Suspense or live partial updates are actually needed.

## Status

PoCs exist for all three (parser/layout/serializer + working backends, all verified by
rasterizing output). Next steps under discussion: smcat live-update (useState → reconcile →
SVG patch), or react-pdf `<Barcode>` leaf wrapping bwip-render/pdf.
