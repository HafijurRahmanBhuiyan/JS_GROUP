# JS Enterprise – Challan Maker
Static website (HTML + CSS + JS). Double-click `index.html` to run; works offline.

- `js/app.js` – form logic, PDF and JPG generation (edit COMPANIES / ITEMS at the top; `put(...)` calls set text positions in PDF points)
- `js/template.js` – original PDF and signature as base64
- `js/pdf-lib.min.js` – pdf-lib 1.17.1 (fills the PDF)
- `js/pdf.min.js`, `js/pdf.worker.min.js` – pdf.js 3.11.174 (renders the PDF to JPG)
- `assets/` – original PDF and the signature PNG (reference)

Features: heading dropdown, company & description dropdowns with "Other", Quantity with automatic "kg", alternating gray/white rows, authorized signature, Download PDF and Download JPG.
