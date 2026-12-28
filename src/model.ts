export type Spending = {
  category: string;
  item: string;
  code: string;
  number: string;
  fund: string;
  cents: number;
};
export type Filing = {
  id: string;
  vendor: string;
  file: string;
  signed: string;
  end: string;
  added: string;
  estimate: string;
  unit: string;
  county: string;
};
export type Entry = Spending | Filing;
export const isFiling = (row: Entry): row is Filing => "vendor" in row;
export const isAmendment = (row: Filing) => / A\d+/.test(row.file);
export const name = (row: Entry) => (isFiling(row) ? row.vendor : row.item);
export const amount = (row: Entry) =>
  isFiling(row)
    ? Math.round(Number(row.estimate.replace(/[$,]/g, "")) * 100)
    : row.cents;
export const sum = (rows: Spending[]) =>
  rows.reduce((total, row) => total + row.cents, 0);
export const included = (rows: Spending[], transfers: boolean) =>
  rows.filter((r) => transfers || r.code !== "D704");
export const money = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export const compact = (cents: number) =>
  cents >= 1e11
    ? "$" + (cents / 1e11).toFixed(3) + "B"
    : "$" + (cents / 1e8).toFixed(1) + "M";
export const groups = [
  [
    "Services and Charges",
    "Services and charges",
    "#2759cc",
    "Professional services, repairs and other charges",
  ],
  [
    "Personal Services",
    "Personnel",
    "#149c92",
    "Salaries, wages and other personnel costs",
  ],
  [
    "Capital Outlays",
    "Capital investments",
    "#f5ae40",
    "Infrastructure, equipment and improvements",
  ],
  [
    "Debt service - principal and interest",
    "Debt payments",
    "#8c70d8",
    "Principal and interest on debt",
  ],
  ["Supplies", "Supplies", "#f07860", "Materials and supplies"],
  [
    "Other Disbursements",
    "Transfers between funds",
    "#7890aa",
    "Money moved to another fund",
  ],
];
export const documents = new Map([
  ["87761", "22751"],
  ["88225", "22751-A1"],
]);
