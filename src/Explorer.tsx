import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  amount,
  groups,
  isFiling,
  isAmendment,
  money,
  name,
  type Entry,
} from "./model";
import { RecordRow, Details } from "./Records";

const columns: ColumnDef<Entry>[] = [
  { id: "name", accessorFn: name, sortingFn: "text" },
  { id: "amount", accessorFn: amount, sortingFn: "basic" },
  {
    id: "category",
    accessorFn: (r) =>
      isFiling(r) ? (isAmendment(r) ? "Amendments" : "Agreements") : r.category,
    filterFn: "equalsString",
  },
  {
    id: "search",
    accessorFn: (r) => Object.values(r).join(" "),
    filterFn: "includesString",
  },
];
export function Explorer({
  kind,
  rows,
}: {
  kind: "contracts" | "spending";
  rows: Entry[];
}) {
  const contracts = kind === "contracts";
  const { category } = useParams();
  const [filter, setFilter] = useState(groups[Number(category)]?.[0] ?? "");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("highest");
  const [selected, select] = useState<Entry>();
  const state = useMemo(
    () => ({
      sorting: [
        { id: sort === "alpha" ? "name" : "amount", desc: sort === "highest" },
      ],
      columnFilters: [
        { id: "category", value: filter },
        { id: "search", value: query.trim() },
      ].filter((f) => f.value),
    }),
    [sort, filter, query],
  );
  const table = useReactTable({
    data: rows,
    columns,
    state,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const matches = table.getFilteredRowModel().rows;
  const headings = contracts
    ? ["Vendor", "Signed", "Estimated cost", "Actions"]
    : ["Expense", "Fund", "Amount"];
  return (
    <div className="wrap body">
      <small>INDIANAPOLIS CONSOLIDATED CITY</small>
      <h1>{contracts ? "Vendor contracts" : "Spending by fund"}</h1>
      <p>
        {contracts
          ? "14 selected 2026 filings. Estimates may include earlier agreement amounts. Actual payments are unknown."
          : "2025 annual report · All categories include transfers. Select a row for its reporting codes."}
      </p>
      <section>
        <div className="filters">
          <input
            type="search"
            aria-label="Search records"
            placeholder={
              contracts
                ? "Search vendor or contract number"
                : "Search fund, expense or code"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">
              {contracts ? "All filings" : "All categories"}
            </option>
            {contracts ? (
              <>
                <option>Agreements</option>
                <option>Amendments</option>
              </>
            ) : (
              groups.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))
            )}
          </select>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="highest">Highest amount</option>
            <option value="lowest">Lowest amount</option>
            <option value="alpha">{headings[0]} A–Z</option>
          </select>
        </div>
        <p id="count" aria-live="polite">
          {matches.length} {matches.length === 1 ? "record" : "records"} ·{" "}
          {contracts
            ? "Select the document icon to read a PDF here. Gray icons mean the PDF is unavailable."
            : money(matches.reduce((n, r) => n + amount(r.original), 0))}
        </p>
        <div className={contracts ? "filingHead head" : "row head"}>
          {headings.map((h) => (
            <b key={h}>{h}</b>
          ))}
        </div>
        <div id="results">
          {matches.length ? (
            table
              .getRowModel()
              .rows.map((row) => (
                <RecordRow
                  key={row.id}
                  row={row.original}
                  open={() => select(row.original)}
                />
              ))
          ) : (
            <p>No matches. Try another search or filter.</p>
          )}
        </div>
        <div className="line">
          <button
            id="prev"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            ← Previous
          </button>
          <span id="pages">
            {matches.length > 0 &&
              "Page " +
                (table.getState().pagination.pageIndex + 1) +
                " of " +
                table.getPageCount()}
          </span>
          <button
            id="next"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next →
          </button>
        </div>
      </section>
      <a href="#sources">Sources and downloads ↗</a>
      {selected && <Details row={selected} onClose={() => select(undefined)} />}
    </div>
  );
}
