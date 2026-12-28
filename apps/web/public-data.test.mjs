import { rmSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { expect, it } from "vitest";
import { downloads, stagePublicFiles } from "./public-data.mjs";

it("stages reviewed files unchanged under unique flat download URLs", ({
  onTestFinished,
}) => {
  const dir = stagePublicFiles();
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, "data");
  expect(readdirSync(target).sort()).toEqual(
    downloads.map((file) => basename(file)).sort(),
  );
  for (const file of downloads) {
    const original = readFileSync(
      join(import.meta.dirname, "../../data", file),
    );
    expect(readFileSync(join(target, basename(file))).equals(original)).toBe(
      true,
    );
  }
});
