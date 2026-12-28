import { describe, it, expect } from "vitest";
import spending from "../../../data/published/indy.json";
import filings from "../../../data/published/contracts.json";
import { amount, documents, groups, included, isAmendment, sum } from "./model";

describe("Indianapolis snapshot", () => {
  it("reconciles exact cents with and without outgoing transfers", () => {
    expect(included(spending, true)).toHaveLength(861);
    expect(sum(included(spending, true))).toBe(254286200839);
    expect(sum(included(spending, false))).toBe(179459470852);
  });
  it("assigns each record to one displayed category", () => {
    for (const row of spending)
      expect(
        groups.filter(([category]) => category === row.category),
      ).toHaveLength(1);
  });
  it("sorts contract estimates as cents", () => {
    expect(Math.max(...filings.map(amount))).toBe(217500000);
    expect(amount(filings.find((r) => r.id === "88318")!)).toBe(169683963);
  });
  it("distinguishes the original agreement from its amendment", () => {
    const pair = filings.filter((r) => documents.has(r.id));
    expect(pair).toHaveLength(2);
    const amendment = pair.find(isAmendment)!;
    expect(documents.get(amendment.id)).toBe("22751-A1");
    expect(amount(amendment) - amount(pair.find((r) => !isAmendment(r))!)).toBe(
      750000,
    );
  });
});
