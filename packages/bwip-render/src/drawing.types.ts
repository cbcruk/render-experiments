export type Point = [number, number];

export type HexagonPoints = [Point, Point, Point, Point, Point];

export interface DrawFont {
  name: string;
  width: number;
  height: number;
  dx: number;
}

export type DrawCommand =
  | { op: "init"; width: number; height: number }
  | { op: "line"; x0: number; y0: number; x1: number; y1: number; lw: number; rgb: string }
  | { op: "polygon"; pts: Point[] }
  | { op: "hexagon"; pts: HexagonPoints }
  | { op: "ellipse"; x: number; y: number; rx: number; ry: number; ccw: boolean }
  | { op: "fill"; rgb: string }
  | { op: "text"; x: number; y: number; str: string; rgb: string; font: DrawFont };
