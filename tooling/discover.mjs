import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { posix as path } from "node:path";
import ts from "typescript";

export function imports(file, source, files, add) {
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  function visit(node) {
    let spec;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      spec = node.moduleSpecifier;
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    )
      spec = node.arguments[0];
    if (spec && ts.isStringLiteral(spec) && spec.text.startsWith(".")) {
      const name = path.join(path.dirname(file), spec.text);
      const target = [
        "",
        ".ts",
        ".tsx",
        ".js",
        ".mjs",
        "/index.ts",
        "/index.tsx",
      ]
        .map((ext) => name + ext)
        .find((f) => files.has(f));
      if (target)
        add(
          file,
          "imports",
          target,
          file +
            ":" +
            (ast.getLineAndCharacterOfPosition(spec.getStart(ast)).line + 1),
        );
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}

function index() {
  const files = new Set(
    execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
      .split("\0")
      .filter((f) => f && lstatSync(f, { throwIfNoEntry: false })?.isFile()),
  );
  const edges = [];
  const add = (from, relation, to, evidence) =>
    edges.push({ from, relation, to, evidence });
  for (const file of files) {
    if (/^(apps\/web|services\/data|tooling|scripts)\/.*\.(tsx?|m?js)$/.test(file))
      imports(file, readFileSync(file, "utf8"), files, add);
  }
  const manifest = "packages/contracts/v1/manifest.json";
  JSON.parse(readFileSync(manifest, "utf8")).reports.forEach((r, i) => {
    const id = [r.jurisdictionId, r.kind, r.year, r.file].join(":");
    const proof = manifest + "#/reports/" + i;
    add(manifest, "lists", id, proof);
    add(r.jurisdictionId, "has report", id, proof);
    add(id, "uses", "data/published/" + r.file, proof);
  });
  const status = "docs/status.md";
  readFileSync(status, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const [ref] of line.matchAll(/#\d+\b/g))
        add(status, "mentions", ref, status + ":" + (i + 1));
    });
  return { files, edges };
}

export function nearby(edges, query, depth) {
  const seen = new Set([query]);
  const result = new Set();
  for (let i = 0; i < depth; i++) {
    const frontier = new Set(seen);
    for (const edge of edges) {
      if (frontier.has(edge.from) || frontier.has(edge.to)) {
        result.add(edge);
        seen.add(edge.from);
        seen.add(edge.to);
      }
    }
  }
  return [...result];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const usage =
    'npm run discover -- <tracked-path|indianapolis|"#35"> [--depth 1-5] [--json]';
  if (!args.length || args.includes("--help")) console.log(usage);
  else {
    const [query, ...options] = args;
    const { files, edges } = index();
    if (
      !files.has(query) &&
      !edges.some((e) => e.from === query || e.to === query)
    )
      throw Error("Unknown graph node: " + query);
    let depth = 1,
      json = false;
    while (options.length) {
      const flag = options.shift();
      if (flag === "--json") json = true;
      else if (flag === "--depth" && /^[1-5]$/.test(options[0]))
        depth = Number(options.shift());
      else throw Error(usage);
    }
    const guides = [...files].filter(
      (f) =>
        path.basename(f) === "AGENTS.md" &&
        (f === "AGENTS.md" || query.startsWith(path.dirname(f) + "/")),
    );
    const matches = nearby(edges, query, depth);
    if (json) console.log(JSON.stringify({ guides, edges: matches }, null, 2));
    else {
      console.log("Guidance:", guides.join(", "));
      for (const e of matches)
        console.log(
          e.from,
          "--" + e.relation + "-->",
          e.to,
          "(" + e.evidence + ")",
        );
      if (!matches.length) console.log("No indexed relationships.");
    }
  }
}
