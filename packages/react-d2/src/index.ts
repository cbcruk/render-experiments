export { Connection, Container, Diagram, Raw, Shape } from "./components.ts";
export type {
  ConnectionProps,
  ContainerProps,
  D2Direction,
  DiagramProps,
  RawProps,
  ShapeProps,
} from "./components.types.ts";
export { buildD2 } from "./build-d2.ts";
export { compileD2, renderToSvg } from "./render.ts";
export type { RenderToSvgOptions } from "./render.ts";
