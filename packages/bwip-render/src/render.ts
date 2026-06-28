import { render, type RenderOptions } from "bwip-js";
import type { DrawCommand } from "./drawing.types.ts";
import { createPdfDrawing, type PdfDrawingOptions } from "./pdf-drawing.ts";
import { recordingDrawing } from "./recording-drawing.ts";
import { svgDrawing } from "./svg-drawing.ts";

export function renderToCommands(options: RenderOptions): DrawCommand[] {
  return render(options, recordingDrawing());
}

export function renderToSvg(options: RenderOptions): string {
  return render(options, svgDrawing());
}

export async function renderToPdf(
  options: RenderOptions,
  pdfOptions?: PdfDrawingOptions,
): Promise<Uint8Array> {
  return render(options, await createPdfDrawing(pdfOptions));
}
