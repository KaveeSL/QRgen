import * as XLSX from "xlsx";
import type { ParseResult, Student } from "../types";

const REG_HEADERS = [
  "reg",
  "regno",
  "reg no",
  "reg number",
  "registration",
  "registration number",
  "registration no",
  "student id",
  "id",
  "index",
  "index no",
];

const NAME_HEADERS = [
  "name",
  "student name",
  "name with initials",
  "initials",
  "full name",
];

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  return headers.findIndex((header) =>
    candidates.some(
      (candidate) => header === candidate || header.includes(candidate),
    ),
  );
}

function cellValue(row: unknown[], index: number): string {
  if (index < 0 || index >= row.length) return "";
  const value = row[index];
  if (value == null) return "";
  return String(value).trim();
}

function parseRows(rows: unknown[][]): ParseResult {
  const warnings: string[] = [];
  const students: Student[] = [];
  let skipped = 0;

  if (rows.length === 0) {
    return { students, skipped: 0, warnings: ["The Excel file is empty."] };
  }

  const firstRow = rows[0].map((cell) => normalizeHeader(cell));
  const regIndex = findColumnIndex(firstRow, REG_HEADERS);
  const nameIndex = findColumnIndex(firstRow, NAME_HEADERS);
  const hasHeader = regIndex >= 0;

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const regCol = hasHeader ? regIndex : 0;
  const nameCol = hasHeader ? nameIndex : 1;

  if (!hasHeader) {
    warnings.push(
      "No header row detected. Using column A for reg number and column B for name (if present).",
    );
  }

  const seen = new Set<string>();

  for (const row of dataRows) {
    const regNo = cellValue(row, regCol);
    if (!regNo) {
      skipped += 1;
      continue;
    }

    if (seen.has(regNo)) {
      skipped += 1;
      warnings.push(`Duplicate reg number skipped: ${regNo}`);
      continue;
    }

    seen.add(regNo);
    students.push({
      regNo,
      name: nameCol >= 0 ? cellValue(row, nameCol) : "",
    });
  }

  return { students, skipped, warnings };
}

export async function parseExcelFile(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    return {
      students: [],
      skipped: 0,
      warnings: ["No worksheet found in the Excel file."],
    };
  }

  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  return parseRows(rows);
}
