import type { DrawingContext } from "bwip-js";
import { type Color, PDFDocument, type PDFFont, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { measureText } from "./measure-text.ts";
import { ellipseToPath, hexToRgb01, pointsToPath, toWinAnsi } from "./path.utils.ts";

interface PdfState {
  page: PDFPage | null;
  font: PDFFont;
  originX: number;
  originY: number;
  fill: Color;
}

function toColor(hex: string): Color {
  const [r, g, b] = hexToRgb01(hex);
  return rgb(r, g, b);
}

function sharedSink(state: PdfState) {
  return {
    scale(): null {
      return null;
    },
    measure(str: string, font: string, fwidth: number, fheight: number) {
      return measureText(str, font, fwidth, fheight);
    },
    line(x0: number, y0: number, x1: number, y1: number, lw: number, rgbHex: string): void {
      state.page?.drawSvgPath(`M${x0},${y0}L${x1},${y1}`, {
        x: state.originX,
        y: state.originY,
        borderColor: toColor(rgbHex),
        borderWidth: lw,
      });
    },
    fill(rgbHex: string): void {
      state.fill = toColor(rgbHex);
    },
    polygon(pts: Array<[number, number]>): void {
      state.page?.drawSvgPath(pointsToPath(pts), {
        x: state.originX,
        y: state.originY,
        color: state.fill,
        borderWidth: 0,
      });
    },
    hexagon(
      pts: [
        [number, number],
        [number, number],
        [number, number],
        [number, number],
        [number, number],
      ],
    ): void {
      state.page?.drawSvgPath(pointsToPath(pts), {
        x: state.originX,
        y: state.originY,
        color: state.fill,
        borderWidth: 0,
      });
    },
    ellipse(x: number, y: number, rx: number, ry: number): void {
      state.page?.drawSvgPath(ellipseToPath(x, y, rx, ry), {
        x: state.originX,
        y: state.originY,
        color: state.fill,
        borderWidth: 0,
      });
    },
    text(
      x: number,
      y: number,
      str: string,
      rgbHex: string,
      font: { name: string; width: number; height: number; dx: number },
    ): void {
      state.page?.drawText(toWinAnsi(str), {
        x: state.originX + x,
        y: state.originY - y,
        size: font.height,
        font: state.font,
        color: toColor(rgbHex),
      });
    },
  };
}

export interface PdfDrawingOptions {
  margin?: number;
}

export async function createPdfDrawing(
  options: PdfDrawingOptions = {},
): Promise<DrawingContext<Promise<Uint8Array>>> {
  const margin = options.margin ?? 10;
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const state: PdfState = {
    page: null,
    font,
    originX: 0,
    originY: 0,
    fill: rgb(0, 0, 0),
  };

  return {
    ...sharedSink(state),
    init(width: number, height: number): void {
      state.page = doc.addPage([width + margin * 2, height + margin * 2]);
      state.originX = margin;
      state.originY = margin + height;
    },
    end(): Promise<Uint8Array> {
      return doc.save();
    },
  };
}

export interface PdfPageDrawingOptions {
  page: PDFPage;
  font: PDFFont;
  ox: number;
  oyTop: number;
}

export function createPdfPageDrawing(options: PdfPageDrawingOptions): DrawingContext<void> {
  const state: PdfState = {
    page: options.page,
    font: options.font,
    originX: options.ox,
    originY: options.oyTop,
    fill: rgb(0, 0, 0),
  };

  return {
    ...sharedSink(state),
    init(): void {},
    end(): void {},
  };
}
