import { copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const repo = join(import.meta.dirname, "../..");

// Only reviewed downloads belong at the flat public URLs.
export const downloads = [
  "SHA256SUMS",
  "raw/22751.pdf",
  "raw/22751-A1.pdf",
  "raw/AFR.xls",
  "raw/departments-2025.txt",
  "raw/funds-2025.txt",
  "published/contracts.json",
  "published/indy.json",
  "previews/22751.jpg",
  "previews/22751-A1.jpg",
];

export function stagePublicFiles() {
  const dir = mkdtempSync(join(tmpdir(), "govtaxtracker-"));
  process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
  cpSync(join(repo, "site"), dir, {
    recursive: true,
    filter: (source) => source !== join(repo, "site", "data"),
  });
  mkdirSync(join(dir, "data"));
  for (const file of downloads) {
    copyFileSync(join(repo, "data", file), join(dir, "data", basename(file)));
  }
  return dir;
}
