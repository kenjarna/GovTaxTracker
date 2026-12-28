import { createHash } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  lstatSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import schema from "../../../packages/contracts/v1/manifest.schema.json" with { type: "json" };

const hash = (data) => createHash("sha256").update(data).digest("hex");
const ajv = new Ajv();
addFormats(ajv);
const manifestSchema = ajv.compile(schema);
const definition = (name) => ajv.getSchema("#/$defs/" + name);
const fail = (message, code = "INVALID_MANIFEST") => {
  throw Object.assign(new Error(message), { code });
};
function check(rule, value, code) {
  if (!rule(value)) fail(ajv.errorsText(rule.errors), code);
}
function read(file) {
  if (!lstatSync(file).isFile()) fail("Expected a regular file");
  return readFileSync(file);
}
function parse(bytes, code) {
  try {
    return JSON.parse(bytes);
  } catch {
    fail("Invalid JSON", code);
  }
}
export function validate(manifest, dir) {
  check(manifestSchema, manifest);
  const ids = new Set();
  for (const j of manifest.jurisdictions) {
    if (ids.has(j.id) || j.countyFips.some((c) => !c.startsWith(j.stateFips)))
      fail("Invalid or duplicate jurisdiction");
    ids.add(j.id);
  }
  const keys = new Set();
  const files = new Map();
  for (const report of manifest.reports) {
    const { file, kind, jurisdictionId, year } = report;
    const key = [jurisdictionId, kind, year].join("/");
    if (
      !ids.has(jurisdictionId) ||
      keys.has(key) ||
      files.has(file) ||
      file === "manifest.json"
    )
      fail("Unknown jurisdiction or duplicate report");
    keys.add(key);
    const bytes = read(join(dir, file));
    if (hash(bytes) !== report.sha256)
      fail("Digest mismatch: " + file, "INVALID_REPORT");
    const rows = parse(bytes, "INVALID_REPORT");
    check(definition(kind), rows, "INVALID_REPORT");
    if (rows.length !== report.count)
      fail("Row count mismatch: " + file, "INVALID_REPORT");
    files.set(file, bytes);
  }
  return files;
}

// Readers resolve current.json once and retain the release ID for every file.
export function publish(mode, input, dir, root) {
  const releases = join(root, "releases");
  const rollback = mode === "rollback";
  if (rollback && !/^[a-f0-9]{64}$/.test(input)) fail("Invalid release ID");
  const source = rollback ? join(releases, input) : dir;
  const bytes = read(rollback ? join(source, "manifest.json") : input);
  const id = hash(bytes);
  if (rollback && id !== input) fail("Release digest mismatch");
  const files = validate(parse(bytes), source);
  if (mode === "check") return id;
  if (!rollback && mode !== "publish") fail("Unknown operation");
  mkdirSync(releases, { recursive: true });
  const temp = mkdtempSync(join(root, ".pending-"));
  try {
    if (!rollback) {
      const stage = join(temp, "release");
      mkdirSync(stage);
      for (const [file, body] of files) writeFileSync(join(stage, file), body);
      writeFileSync(join(stage, "manifest.json"), bytes);
      try {
        renameSync(stage, join(releases, id));
      } catch (error) {
        if (!["EEXIST", "ENOTEMPTY"].includes(error.code)) throw error;
        return publish("rollback", id, null, root);
      }
    }
    const next = { version: "1.0.0", release: id };
    check(definition("pointer"), next);
    const pointer = join(temp, "current.json");
    writeFileSync(pointer, JSON.stringify(next) + "\n");
    renameSync(pointer, join(root, "current.json"));
    return id;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export function main() {
  const [
    ,
    ,
    mode = "check",
    input = "packages/contracts/v1/manifest.json",
    dir = "data/published",
  ] = process.argv;
  try {
    console.log(publish(mode, input, dir, ".publication"));
  } catch (e) {
    const code = ["INVALID_MANIFEST", "INVALID_REPORT"].includes(e.code)
      ? e.code
      : "UNAVAILABLE";
    const result = {
      version: "1.0.0",
      code,
      message:
        code === "UNAVAILABLE"
          ? "Check input paths and permissions"
          : e.message,
    };
    check(definition("error"), result);
    console.error(JSON.stringify(result));
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main();
}
