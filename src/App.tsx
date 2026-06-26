import { useCallback, useRef, useState } from "react";
import type { ParseResult, Student } from "./types";
import "./App.css";

type AppState = "idle" | "parsed" | "generating";

function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" />
      <path d="M14 14h2v2h-2zM18 14h3v3h-3zM14 18h2v3h-2zM18 18h1v1h-1zM20 18h1v1h-1z" fill="currentColor" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 16V4m0 0L7 9m5-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 9V4h10v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="5" y="9" width="14" height="8" rx="1" stroke="currentColor" strokeWidth="2" />
      <path d="M7 14h10v6H7z" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<AppState>("idle");
  const [fileName, setFileName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [parseInfo, setParseInfo] = useState<ParseResult | null>(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const reset = useCallback(() => {
    setState("idle");
    setFileName("");
    setStudents([]);
    setSelected(new Set());
    setParseInfo(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError("");

    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError("Please upload an Excel file (.xlsx, .xls) or CSV.");
      return;
    }

    try {
      const { parseExcelFile } = await import("./utils/parseExcel");
      const result = await parseExcelFile(file);
      setParseInfo(result);
      setStudents(result.students);
      setSelected(new Set(result.students.map((s) => s.regNo)));
      setFileName(file.name);
      setState(result.students.length > 0 ? "parsed" : "idle");

      if (result.students.length === 0) {
        setError("No valid registration numbers found in the file.");
      }
    } catch {
      setError("Could not read the Excel file. Check the format and try again.");
      setState("idle");
    }
  }, []);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const toggleStudent = (regNo: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(regNo)) next.delete(regNo);
      else next.add(regNo);
      return next;
    });
  };

  const allSelected = students.length > 0 && selected.size === students.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(students.map((s) => s.regNo)));
    }
  };

  const selectedStudents = students.filter((s) => selected.has(s.regNo));
  const selectedCount = selectedStudents.length;

  const onGenerate = async () => {
    if (selectedCount === 0) return;

    setState("generating");
    setError("");

    try {
      const { downloadBlob, generateQrPdf } = await import("./utils/generatePdf");
      const blob = await generateQrPdf(selectedStudents);
      const baseName = fileName.replace(/\.[^.]+$/, "") || "students";
      downloadBlob(blob, `${baseName}-qr-codes.pdf`);
    } catch {
      setError("Failed to generate PDF. Please try again.");
    } finally {
      setState("parsed");
    }
  };

  const pageCount = Math.ceil(selectedCount / 8);
  const hasStudents = students.length > 0;

  return (
    <div className="app">
      <header className="hero-header">
        <div className="hero-bg-pattern" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-brand">
            <div className="hero-logo">
              <QrIcon />
            </div>
            <div>
              <p className="hero-eyebrow">CODL · Student Tools</p>
              <h1>
                QR<span className="hero-accent">gen</span>
              </h1>
              <p className="hero-tagline">
                Turn Excel reg numbers into print-ready A4 QR labels — 8 per sheet, cut &amp; go.
              </p>
            </div>
          </div>

          <div className="hero-steps">
            <div className="hero-step">
              <span className="hero-step-icon">
                <UploadIcon />
              </span>
              <span>Upload</span>
            </div>
            <span className="hero-step-arrow">→</span>
            <div className="hero-step">
              <span className="hero-step-icon">
                <QrIcon />
              </span>
              <span>Select</span>
            </div>
            <span className="hero-step-arrow">→</span>
            <div className="hero-step">
              <span className="hero-step-icon">
                <PrintIcon />
              </span>
              <span>Print</span>
            </div>
          </div>
        </div>

        <div className="hero-badges">
          <span className="hero-badge">Offline</span>
          <span className="hero-badge">No server</span>
          <span className="hero-badge">A4 ready</span>
        </div>
      </header>

      <div className={`workspace${hasStudents ? " has-dock" : ""}`}>
          <section className="card upload-card">
            <h2>1. Upload Excel file</h2>
            <p className="hint">
              Columns: <strong>Registration Number</strong> (required) and{" "}
              <strong>Name with initials</strong> (optional). Header row is detected
              automatically.
            </p>

            <div
              className={`dropzone ${isDragging ? "dragging" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={onFileChange}
                hidden
              />
              <span className="dropzone-icon">
                <UploadIcon />
              </span>
              <p>Drag & drop your Excel file here, or click to browse</p>
              <span className="dropzone-formats">.xlsx · .xls · .csv</span>
            </div>

            {fileName && (
              <div className="file-badge">
                <span>{fileName}</span>
                <button type="button" className="link-btn" onClick={reset}>
                  Remove
                </button>
              </div>
            )}
          </section>

          {hasStudents && parseInfo && (
            <section className="card verify-card">
              <div className="verify-header">
                <h2>2. Verify &amp; select</h2>
                <div className="verify-actions">
                  <span className="verify-count">
                    {selectedCount} of {students.length} selected
                  </span>
                  <button type="button" className="select-all-btn" onClick={toggleAll}>
                    {allSelected ? "Deselect all" : "Select all"}
                  </button>
                </div>
              </div>

              {parseInfo.warnings.length > 0 && (
                <div className="warnings">
                  {parseInfo.warnings.slice(0, 5).map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                  {parseInfo.warnings.length > 5 && (
                    <p>…and {parseInfo.warnings.length - 5} more warnings</p>
                  )}
                </div>
              )}

              <div className="preview-table-wrap">
                <table className="preview-table">
                  <thead>
                    <tr>
                      <th className="col-check">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleAll}
                          aria-label="Select all students"
                        />
                      </th>
                      <th>#</th>
                      <th>Reg Number</th>
                      <th>Name with initials</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student, index) => {
                      const isChecked = selected.has(student.regNo);
                      return (
                        <tr
                          key={student.regNo}
                          className={isChecked ? "row-selected" : "row-unselected"}
                          onClick={() => toggleStudent(student.regNo)}
                        >
                          <td className="col-check" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleStudent(student.regNo)}
                              aria-label={`Select ${student.regNo}`}
                            />
                          </td>
                          <td>{index + 1}</td>
                          <td>{student.regNo}</td>
                          <td>{student.name || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {error && <div className="error-banner">{error}</div>}
      </div>

      {hasStudents && (
        <div className="generate-dock">
          <div className="generate-dock-inner">
            <div className="dock-brand">
              <span className="dock-step">3</span>
              <div>
                <p className="dock-title">Generate PDF</p>
                <p className="dock-sub">
                  {selectedCount} of {students.length} checked · {pageCount} A4 page
                  {pageCount !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="dock-metrics">
              <div className="dock-metric">
                <span className="dock-metric-val">{selectedCount}</span>
                <span className="dock-metric-lbl">Selected</span>
              </div>
              <div className="dock-metric">
                <span className="dock-metric-val">{pageCount}</span>
                <span className="dock-metric-lbl">Pages</span>
              </div>
              {parseInfo && parseInfo.skipped > 0 && (
                <div className="dock-metric muted">
                  <span className="dock-metric-val">{parseInfo.skipped}</span>
                  <span className="dock-metric-lbl">Skipped</span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="generate-btn dock-btn"
              onClick={() => void onGenerate()}
              disabled={state === "generating" || selectedCount === 0}
            >
              <PrintIcon />
              {state === "generating"
                ? "Generating…"
                : selectedCount === 0
                  ? "Select students"
                  : `Generate ${selectedCount} QR codes`}
            </button>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>All processing happens in your browser — files are never uploaded to a server.</p>
        <br></br>
        <br></br>
        <br></br>
        <br></br>
      </footer>
    </div>
  );
}
