import { expect, it } from "vitest";
import manifest from "../../../packages/contracts/v1/manifest.json";
import spending from "../../../data/published/indy.json";
import contracts from "../../../data/published/contracts.json";
import { type Filing, type Spending, amount, included, sum } from "./model";

// Keep this consumer test independent of the publisher and its validator.
const fixtures = {
  "indy.json": spending,
  "contracts.json": contracts,
} satisfies {
  "indy.json": Spending[];
  "contracts.json": Filing[];
};
it("resolves independent city reports without a backend", () => {
  const city = manifest.jurisdictions.find((j) => j.id === "indianapolis")!;
  expect(city.countyFips).toEqual(["18097"]);
  const reports = manifest.reports.filter((r) => r.jurisdictionId === city.id);
  const expenses = reports.find(
    (r) => r.kind === "spending" && r.year === 2025,
  );
  const awards = reports.find((r) => r.kind === "contracts" && r.year === 2026);
  expect(expenses?.file).toBe("indy.json");
  expect(awards).toMatchObject({ file: "contracts.json", coverage: "partial" });
  expect(sum(included(fixtures["indy.json"], false))).toBe(179459470852);
  expect(
    fixtures["contracts.json"].every((r) => Number.isSafeInteger(amount(r))),
  ).toBe(true);
  expect(reports.some((r) => r.kind === "contracts" && r.year === 2025)).toBe(
    false,
  );
});
