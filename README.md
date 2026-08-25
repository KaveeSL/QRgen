# QRgen

**Bulk student QR code label generator for A4 printing**

CODL · Student Tools

Turn an Excel list of student registration numbers into print-ready A4 QR label sheets — 8 labels per page, ready to cut out and use.

After GitHub Pages is enabled, the web app is at **[https://kaveesl.github.io/QRgen/](https://kaveesl.github.io/QRgen/)**.

---

## What is QRgen?

QRgen is a free desktop and web tool built for schools and universities that need to generate **many student QR codes at once**. Instead of creating QR codes one by one, you upload a single Excel file with registration numbers (and optional names), select which students you need, and download a PDF with professionally laid-out labels.

Each label includes:

- **Registration number** (top, bold)
- **Name with initials** (below the reg number)
- **QR code** (encodes the registration number)

Labels are arranged on **A4 paper in a 2×4 grid (8 per sheet)** with bordered boxes, so you can print, cut along the lines, and hand them out.

---

## Features

| Feature | Description |
|---------|-------------|
| **Bulk upload** | Import hundreds of students from `.xlsx`, `.xls`, or `.csv` |
| **Selective generation** | Checkbox each student — only checked rows go into the PDF |
| **Auto-detect columns** | Finds reg number and name columns from common header names |
| **A4 print layout** | 8 bordered labels per page, optimized for cutting |
| **Offline & private** | All processing runs in your browser — no server, no data upload |
| **Desktop app** | Install on Mac or Windows and double-click to open |
| **No account needed** | No login, no database, no internet required after install |

---

## How it works

```
Upload Excel  →  Verify & select students  →  Generate PDF  →  Print & cut
```

### Step 1 — Upload Excel file

Drag and drop or browse for your student list. Supported formats: `.xlsx`, `.xls`, `.csv`.

### Step 2 — Verify & select

Review the imported list in a table. Use checkboxes to include or exclude individual students. Use **Select all** / **Deselect all** for bulk selection.

### Step 3 — Generate PDF

Click **Generate PDF** in the bottom action bar. Only checked students are included. The PDF downloads automatically.

### Step 4 — Print

Print on A4 paper. Each sheet has 8 labels. Cut along the box borders.

---

## Excel file format

Your spreadsheet needs at least a **registration number** column. A **name with initials** column is optional.

### Example

| Registration Number | Name with initials |
|---------------------|--------------------|
| 2024/CS/001         | A.B. Perera        |
| 2024/CS/002         | K.M. Silva         |
| 2024/CS/003         | R.N. Fernando      |

### Supported column headers (auto-detected)

**Registration number:** `Reg No`, `Reg Number`, `Registration Number`, `Student ID`, `Index`, etc.

**Name:** `Name`, `Name with initials`, `Student Name`, `Initials`, etc.

**No header row?** Column A is treated as the registration number and column B as the name.

A sample file is included in the repo: [`sample-students.xlsx`](sample-students.xlsx)

---

## Label layout

Each A4 page contains **8 labels** in a 2-column × 4-row grid:

```
┌─────────────┬─────────────┐
│  REG NO     │  REG NO     │
│  Name       │  Name       │
│  [QR CODE]  │  [QR CODE]  │
├─────────────┼─────────────┤
│  REG NO     │  REG NO     │
│  Name       │  Name       │
│  [QR CODE]  │  [QR CODE]  │
├─────────────┼─────────────┤
│     ...     │     ...     │
└─────────────┴─────────────┘
```

- Font: **Cascadia Code**
- QR code content: the student's registration number
- Bordered boxes for easy cutting

---

## Privacy & security

QRgen is a **100% client-side** application:

- Student data is **never sent to any server**
- No internet connection required after the app is installed
- Files are processed entirely on your computer
- Nothing is stored between sessions

---

## Hosted web app

QRgen is a static site (everything runs in the browser). It can be hosted on GitHub Pages or Netlify.

### GitHub Pages

1. Merge this hosting branch to `main` (the **Deploy GitHub Pages** workflow builds and publishes automatically).
2. In the GitHub repo: **Settings → Pages → Source → GitHub Actions** (needed once).
3. Open **[https://kaveesl.github.io/QRgen/](https://kaveesl.github.io/QRgen/)**.

You can also trigger a deploy from the **Actions** tab with **Run workflow**.

### Netlify

```bash
npm install
npm run deploy
```

Or connect the GitHub repo in the [Netlify dashboard](https://app.netlify.com) — `netlify.toml` already sets the build command and publish folder.

---

## Desktop app (recommended)

QRgen can be installed as a normal desktop application on **macOS** and **Windows**. No terminal or `npm run dev` needed for daily use.

### For end users (no coding required)

**Windows:** Run `QRgen Setup 1.0.0.exe` → install → open from Desktop or Start Menu.

**Mac:** Open the `.dmg` → drag QRgen to Applications → double-click to open.

> On first launch, macOS may show an "unidentified developer" warning. Right-click the app → **Open** → **Open** again.

### Build installers yourself

```bash
# macOS (.dmg + .app)
npm run pack:mac

# Windows (.exe installer)
npm run pack:win
```

Output files appear in the `release/` folder:

| Platform | File to share |
|----------|---------------|
| Windows  | `release/QRgen Setup 1.0.0.exe` |
| macOS    | `release/QRgen-1.0.0-arm64.dmg` |

---

## Run from source (developers)

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm

### Setup

```bash
git clone https://github.com/KaveeSL/QRgen.git
cd QRgen
npm install
```

### Development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Production build

```bash
npm run build
npm run preview
```

### Test desktop window (dev mode)

```bash
npm run desktop
```

> **Note:** `npm run desktop` shows "Electron" in the Dock during development. For the proper **QRgen** icon and name, use the packaged `.app` or `.exe` from `npm run pack:mac` / `npm run pack:win`.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Excel parsing | SheetJS (`xlsx`) |
| QR generation | `qrcode` |
| PDF export | jsPDF |
| Desktop packaging | Electron + electron-builder |
| Font | Cascadia Code |

---

## Project structure

```
QRgen/
├── src/
│   ├── App.tsx              # Main UI
│   ├── utils/
│   │   ├── parseExcel.ts    # Excel file parser
│   │   ├── generatePdf.ts   # PDF + QR label generator
│   │   └── renderText.ts    # Label text rendering
├── electron/
│   └── main.cjs             # Desktop app entry point
├── public/
│   └── icon.png             # App icon
├── scripts/
│   └── generate-icons.mjs   # Icon builder for Mac/Windows
├── sample-students.xlsx     # Example input file
└── release/                 # Built installers (not in git)
```

---

## Scripts reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run deploy` | Build and publish the web app (Netlify) |
| `npm run desktop` | Build and open in Electron (dev) |
| `npm run pack:mac` | Build macOS `.dmg` installer |
| `npm run pack:win` | Build Windows `.exe` installer |
| `npm run icons` | Regenerate app icons from `public/icon.png` |

---

## Contributing

Contributions, issues, and feature requests are welcome. Feel free to open an issue or submit a pull request on [GitHub](https://github.com/KaveeSL/QRgen).

---

## License

This project is developed for **CODL** (Centre for Open and Distance Learning).  
Use and modify freely for educational and institutional purposes.

---

<p align="center">
  <strong>QRgen</strong> — Upload · Select · Print<br>
  Built with ❤️ for CODL Student Tools
</p>
