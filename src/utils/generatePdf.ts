import jsPDF from "jspdf";
import QRCode from "qrcode";
import type { Student } from "../types";
import { ensureCascadiaFont } from "./cascadiaFont";
import { renderTextImage } from "./renderText";

const A4_WIDTH = 210;
const A4_HEIGHT = 297;
const MARGIN = 8;
const COLS = 2;
const ROWS = 4;
const PER_PAGE = COLS * ROWS;

const USABLE_WIDTH = A4_WIDTH - MARGIN * 2;
const USABLE_HEIGHT = A4_HEIGHT - MARGIN * 2;
const BOX_WIDTH = USABLE_WIDTH / COLS;
const BOX_HEIGHT = USABLE_HEIGHT / ROWS;

const REG_FONT_SIZE = 7;
const NAME_FONT_SIZE = 6;
const QR_SIZE = 36;
const TEXT_PADDING = 2;
const TEXT_QR_GAP = 1.5;

async function createQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 320,
    color: { dark: "#000000", light: "#ffffff" },
  });
}

function drawLabelBox(
  doc: jsPDF,
  student: Student,
  qrDataUrl: string,
  col: number,
  row: number,
): void {
  const x = MARGIN + col * BOX_WIDTH;
  const y = MARGIN + row * BOX_HEIGHT;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.rect(x, y, BOX_WIDTH, BOX_HEIGHT);

  const centerX = x + BOX_WIDTH / 2;
  const maxTextWidth = BOX_WIDTH - TEXT_PADDING * 2;
  let contentY = y + 5;

  const regImage = renderTextImage(
    student.regNo,
    REG_FONT_SIZE,
    true,
    maxTextWidth,
  );
  doc.addImage(
    regImage.dataUrl,
    "PNG",
    centerX - regImage.widthMm / 2,
    contentY,
    regImage.widthMm,
    regImage.heightMm,
  );
  contentY += regImage.heightMm + 0.8;

  if (student.name) {
    const nameImage = renderTextImage(
      student.name,
      NAME_FONT_SIZE,
      false,
      maxTextWidth,
    );
    doc.addImage(
      nameImage.dataUrl,
      "PNG",
      centerX - nameImage.widthMm / 2,
      contentY,
      nameImage.widthMm,
      nameImage.heightMm,
    );
    contentY += nameImage.heightMm;
  }

  const qrX = centerX - QR_SIZE / 2;
  const qrY = contentY + TEXT_QR_GAP;
  doc.addImage(qrDataUrl, "PNG", qrX, qrY, QR_SIZE, QR_SIZE);
}

export async function generateQrPdf(students: Student[]): Promise<Blob> {
  await ensureCascadiaFont();

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  for (let i = 0; i < students.length; i += 1) {
    if (i > 0 && i % PER_PAGE === 0) {
      doc.addPage();
    }

    const pageIndex = i % PER_PAGE;
    const col = pageIndex % COLS;
    const row = Math.floor(pageIndex / COLS);
    const student = students[i];

    const qrDataUrl = await createQrDataUrl(student.regNo);
    drawLabelBox(doc, student, qrDataUrl, col, row);
  }

  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
