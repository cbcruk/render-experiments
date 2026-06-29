import bwipjs from "bwip-js";

const { FontLib } = bwipjs;

export interface TextMetrics {
  width: number;
  ascent: number;
  descent: number;
}

export function measureText(
  str: string,
  font: string,
  fwidth: number,
  fheight: number,
): TextMetrics {
  const fw = fwidth | 0;
  const fh = fheight | 0;
  const fontid = FontLib.lookup(font);
  let width = 0;
  let ascent = 0;
  let descent = 0;

  for (let i = 0; i < str.length; i += 1) {
    const glyph = FontLib.getglyph(fontid, str.charCodeAt(i), fw, fh);
    if (!glyph) {
      continue;
    }
    ascent = Math.max(ascent, glyph.top);
    descent = Math.max(descent, glyph.height - glyph.top);
    width += i === str.length - 1 ? glyph.left + glyph.width : glyph.advance;
  }

  return { width, ascent, descent };
}
