# QRgen

CODL · Student Tools — Turn Excel reg numbers into print-ready A4 QR labels (8 per sheet, cut & go).

Bulk student QR code label generator. Upload an Excel file with registration numbers (and optional names), verify the count, and download a print-ready A4 PDF with 8 cut-out labels per sheet.

## Excel format

| Registration Number | Name with initials |
|---------------------|--------------------|
| 2024/CS/001         | A.B. Perera        |
| 2024/CS/002         | K.M. Silva         |

- Column headers are auto-detected (e.g. "Reg No", "Registration Number", "Name", "Name with initials").
- If there is no header row, column A = reg number, column B = name.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Desktop app (double-click to open)

This project is a pure frontend app — no server or database needed. Package it as local desktop software so you don't run `npm run dev` every time.

### Quick test (opens like an app window)

```bash
npm run desktop
```

### Create installable app (Mac `.dmg` / Windows `.exe`)

```bash
# Mac
npm run pack:mac

# Windows installer (share this single file)
npm run pack:win
```

**Windows:** Share only `release/QRgen Setup 1.0.0.exe` — the other person double-clicks it, installs, and opens QRgen from Desktop or Start Menu. No Node.js or project files needed.

**Mac:** Share `release/QRgen-1.0.0-arm64.dmg` or `release/mac-arm64/QRgen.app`.

### Lighter option: Tauri (optional)

Tauri builds smaller apps (~10–20 MB vs ~150 MB for Electron) but requires [Rust](https://rustup.rs/) installed once:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
npm run tauri:build
```
