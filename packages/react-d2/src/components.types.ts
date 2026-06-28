import type { ReactNode } from "react";

export type D2Direction = "->" | "<-" | "<->" | "--";

export interface DiagramProps {
  children?: ReactNode;
}

export interface ContainerProps {
  id: string;
  label?: string;
  children?: ReactNode;
}

export interface ShapeProps {
  id: string;
  label?: string;
  shape?: string;
}

export interface ConnectionProps {
  from: string;
  to: string;
  label?: string;
  direction?: D2Direction;
}

export interface RawProps {
  children: string;
}
