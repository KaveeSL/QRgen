const MM_TO_PX = 96 / 25.4;
const RENDER_SCALE = 4;

export interface TextImage {
  dataUrl: string;
  widthMm: number;
  heightMm: number;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPx: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidthPx && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) lines.push(current);
  return lines.length > 0 ? lines : [text];
}

export function renderTextImage(
  text: string,
  fontSizeMm: number,
  bold: boolean,
  maxWidthMm: number,
): TextImage {
  const fontSizePx = fontSizeMm * MM_TO_PX * RENDER_SCALE;
  const maxWidthPx = maxWidthMm * MM_TO_PX * RENDER_SCALE;
  const weight = bold ? "700" : "400";
  const font = `${weight} ${fontSizePx}px "Cascadia Code", monospace`;

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d")!;
  measureCtx.font = font;
  const lines = wrapLines(measureCtx, text, maxWidthPx);

  const lineHeight = fontSizePx * 1.15;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(maxWidthPx);
  canvas.height = Math.ceil(lineHeight * lines.length);

  const ctx = canvas.getContext("2d")!;
  ctx.font = font;
  ctx.fillStyle = "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  lines.forEach((line, index) => {
    ctx.fillText(line, canvas.width / 2, index * lineHeight);
  });

  return {
    dataUrl: canvas.toDataURL("image/png"),
    widthMm: maxWidthMm,
    heightMm: canvas.height / (RENDER_SCALE * MM_TO_PX),
  };
}
