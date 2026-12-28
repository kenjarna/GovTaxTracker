import { describe, it, expect, afterEach } from "vitest";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { publish, validate } from "./publication.mjs";
import fixture from "../../../packages/contracts/v1/manifest.json";

const repo = join(import.meta.dirname, "../../..");
const dir = join(repo, "data/published");
const manifest = join(repo, "packages/contracts/v1/manifest.json");
let root;
afterEach(() => {
  if (root) rmSync(root, { recursive: true, force: true });
  root = undefined;
});
describe("producer boundary", () => {
  it.each([
    ["unknown major", (m) => (m.version = "2.0.0")],
    ["unknown jurisdiction", (m) => (m.reports[0].jurisdictionId = "missing")],
    ["duplicate report", (m) => m.reports.push(m.reports[0])],
    ["wrong state", (m) => (m.jurisdictions[0].countyFips = ["39001"])],
    ["path traversal", (m) => (m.reports[0].file = "../indy.json")],
    ["bad date", (m) => (m.reports[0].freshness.asOf = "2025-02-30")],
    ["wrong count", (m) => m.reports[0].count++],
    ["missing source", (m) => delete m.reports[0].provenance],
  ])("rejects %s", (_, change) => {
    const candidate = structuredClone(fixture);
    change(candidate);
    expect(() => validate(candidate, dir)).toThrow();
  });
  it("rejects a correctly hashed report with fractional cents", () => {
    root = mkdtempSync(join(tmpdir(), "publisher-"));
    const m = structuredClone(fixture);
    const body = JSON.stringify([
      { ...JSON.parse(readFileSync(join(dir, "indy.json")))[0], cents: 0.5 },
    ]);
    writeFileSync(join(root, "indy.json"), body);
    Object.assign(m.reports[0], {
      count: 1,
      sha256: createHash("sha256").update(body).digest("hex"),
    });
    expect(() => validate(m, root)).toThrow(/integer/);
  });
  it("keeps the active snapshot intact on failure and rechecks archived bytes on rollback", () => {
    root = mkdtempSync(join(tmpdir(), "publisher-"));
    const active = () =>
      JSON.parse(readFileSync(join(root, "current.json"))).release;
    const a = publish("publish", manifest, dir, root);
    expect(publish("publish", manifest, dir, root)).toBe(a);
    const next = join(root, "next.json");
    const m = structuredClone(fixture);
    m.reports[0].freshness.status = "stale";
    writeFileSync(next, JSON.stringify(m));
    const b = publish("publish", next, dir, root);
    expect(b).not.toBe(a);
    expect(active()).toBe(b);
    m.reports[0].sha256 = "0".repeat(64);
    writeFileSync(next, JSON.stringify(m));
    expect(() => publish("publish", next, dir, root)).toThrow(/Digest/);
    expect(active()).toBe(b);
    publish("rollback", a, null, root);
    expect(active()).toBe(a);
    writeFileSync(join(root, "releases", b, "contracts.json"), "[]");
    expect(() => publish("rollback", b, null, root)).toThrow(/Digest/);
    expect(active()).toBe(a);
  });
});
