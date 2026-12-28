// Only recompute mechanical metadata. A reviewer supplies scope, dates and provenance.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validate } from "./publication.mjs";
import manifest from "../../../packages/contracts/v1/manifest.json" with { type: "json" };

const dir = "data/published";
for (const report of manifest.reports) {
  const bytes = readFileSync(join(dir, report.file));
  report.count = JSON.parse(bytes).length;
  report.sha256 = createHash("sha256").update(bytes).digest("hex");
}
validate(manifest, dir);
console.log(JSON.stringify(manifest, null, 2));
