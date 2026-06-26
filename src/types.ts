export interface Student {
  regNo: string;
  name: string;
}

export interface ParseResult {
  students: Student[];
  skipped: number;
  warnings: string[];
}
