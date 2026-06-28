import { createElement, type ReactElement } from "react";
import type {
  ConnectionProps,
  ContainerProps,
  DiagramProps,
  RawProps,
  ShapeProps,
} from "./components.types.ts";

export function Diagram({ children }: DiagramProps): ReactElement {
  return createElement("diagram", null, children);
}

export function Container({ id, label, children }: ContainerProps): ReactElement {
  return createElement("container", { id, label }, children);
}

export function Shape({ id, label, shape }: ShapeProps): ReactElement {
  return createElement("shape", { id, label, shape });
}

export function Connection({ from, to, label, direction }: ConnectionProps): ReactElement {
  return createElement("connection", { from, to, label, direction });
}

export function Raw({ children }: RawProps): ReactElement {
  return createElement("raw", null, children);
}
