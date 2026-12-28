import { expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { imports, nearby } from "./discover.mjs";

it("resolves static and lazy imports without running source", () => {
  const found = [];
  imports(
    "src/a.ts",
    "throw Error(); export * from './b';\nimport('./c'); import('./missing')",
    new Set(["src/b.ts", "src/c.tsx"]),
    (...edge) => found.push(edge),
  );
  expect(found).toEqual([
    ["src/a.ts", "imports", "src/b.ts", "src/a.ts:1"],
    ["src/a.ts", "imports", "src/c.tsx", "src/a.ts:2"],
  ]);
});
it("bounds traversal in both directions and handles cycles", () => {
  const edges = [
    { from: "b", to: "a" },
    { from: "b", to: "c" },
    { from: "c", to: "b" },
  ];
  expect(nearby(edges, "a", 1)).toEqual(edges.slice(0, 1));
  expect(nearby(edges, "a", 4)).toEqual(edges);
});
it("connects reports to their files with manifest evidence", () => {
  const { edges } = JSON.parse(
    execFileSync(
      process.execPath,
      ["tooling/discover.mjs", "indianapolis", "--depth", "2", "--json"],
      { encoding: "utf8" },
    ),
  );
  expect(edges).toContainEqual(
    expect.objectContaining({
      to: "data/published/indy.json",
      evidence: expect.stringContaining("#/reports/"),
    }),
  );
});

it("finds workspace guidance and model consumers after relocation", () => {
  const { guides, edges } = JSON.parse(
    execFileSync(
      process.execPath,
      ["tooling/discover.mjs", "apps/web/src/model.ts", "--json"],
      { encoding: "utf8" },
    ),
  );
  expect(guides).toContain("apps/web/AGENTS.md");
  expect(edges).toContainEqual(
    expect.objectContaining({ from: "apps/web/src/model.test.ts" }),
  );
});

it("links the publication CLI and producer tests to the data workspace", () => {
  const { guides, edges } = JSON.parse(
    execFileSync(
      process.execPath,
      [
        "tooling/discover.mjs",
        "services/data/publication/publication.mjs",
        "--json",
      ],
      { encoding: "utf8" },
    ),
  );
  expect(guides).toContain("services/data/AGENTS.md");
  expect(edges.map(({ from }) => from)).toEqual(
    expect.arrayContaining([
      "scripts/publication.mjs",
      "services/data/publication/publication.test.mjs",
    ]),
  );
});
