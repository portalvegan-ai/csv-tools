// CSV Cleaner: change only this file (and names) to make a new product.
import Papa from "papaparse";

export const INFO = {
  title: "CSV Cleaner & Deduplicator",
  description: "Trim spaces, remove identical rows and tidy column headers. Values are not otherwise changed. Options: trim, dedupe, normalize_headers (all true by default).",
};

// ---- CSV cleaner ----
export function cleanCsv(csv, opt = {}) {
  const { trim = true, dedupe = true, normalize_headers = true } = opt;
  const parsed = Papa.parse(csv.replace(/^\uFEFF/, ""), { skipEmptyLines: "greedy" });
  const bad = parsed.errors.find((e) => e.code !== "UndetectableDelimiter");
  if (bad) return { error: `CSV problem: ${bad.message}` };
  let [header, ...rows] = parsed.data;
  if (!header) return { error: "CSV is empty" };
  const uneven = rows.findIndex((r) => r.length !== header.length);
  if (uneven >= 0) return { error: `Data row ${uneven + 1} has ${rows[uneven].length} fields, header has ${header.length}` };

  let changed = 0;
  if (trim) rows = rows.map((r) => r.map((v) => { const t = v.trim(); if (t !== v) changed++; return t; }));
  if (normalize_headers) {
    const seen = new Set();
    header = header.map((h, i) => {
      const base = h.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_|_$/g, "") || `column_${i + 1}`;
      let name = base;
      for (let n = 2; seen.has(name); n++) name = `${base}_${n}`;
      seen.add(name);
      return name;
    });
  }
  const before = rows.length;
  if (dedupe) rows = [...new Map(rows.map((r) => [JSON.stringify(r), r])).values()];
  return {
    csv: Papa.unparse([header, ...rows], { delimiter: parsed.meta.delimiter, newline: "\n" }),
    headers: header, rows_in: before, rows_out: rows.length,
    duplicates_removed: before - rows.length, cells_trimmed: changed,
  };
}

export const TOOLS = [
  {
    path: "/csv-clean", price: "0.01", summary: "Trim, deduplicate and tidy a CSV, with a change report",
    example: { csv: "Name,City\n Ann ,Miami\nAnn,Miami" },
    run(b) {
      if (typeof b.csv !== "string") return { status: 400, body: { error: 'Send "csv" as a string' } };
      const result = cleanCsv(b.csv, b);
      return result.error ? { status: 422, body: result } : { status: 200, body: result };
    },
  },
];
