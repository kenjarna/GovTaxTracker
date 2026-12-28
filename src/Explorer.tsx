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
  {
    id: "fund",
    accessorFn: (r) => (isFiling(r) ? undefined : r.fund),
    sortingFn: "text",
  },
  {
    id: "signed",
    accessorFn: (r) => {
      if (!isFiling(r)) return undefined;
      const [month, day, year] = r.signed.split("/").map(Number);
      return Date.UTC(year, month - 1, day);
    },
    sortingFn: "basic",
  },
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
  const [sort, setSort] = useState("amount:desc");
  const [column, direction] = sort.split(":");
  const [selected, select] = useState<Entry>();
  const state = useMemo(
    () => ({
      sorting: [{ id: column, desc: direction === "desc" }],
      columnFilters: [
        { id: "category", value: filter },
        { id: "search", value: query.trim() },
      ].filter((f) => f.value),
    }),
    [column, direction, filter, query],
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
  const headings = [
    { id: "name", label: contracts ? "Vendor" : "Expense" },
    contracts
      ? { id: "signed", label: "Signed" }
      : { id: "fund", label: "Fund" },
    { id: "amount", label: contracts ? "Estimated cost" : "Amount" },
  ];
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
            <option value="amount:desc">Highest amount</option>
            <option value="amount:asc">Lowest amount</option>
            {headings.slice(0, 2).map(({ id, label }) => (
              <optgroup key={id} label={label}>
                <option value={id + ":asc"}>
                  {id === "signed" ? "Oldest first" : label + " A–Z"}
                </option>
                <option value={id + ":desc"}>
                  {id === "signed" ? "Newest first" : label + " Z–A"}
                </option>
              </optgroup>
            ))}
          </select>
        </div>
        <p id="count" aria-live="polite">
          {matches.length} {matches.length === 1 ? "record" : "records"} ·{" "}
          {contracts
            ? "Select the document icon to read a PDF here. Gray icons mean the PDF is unavailable."
            : money(matches.reduce((n, r) => n + amount(r.original), 0))}
        </p>
        <div className={contracts ? "filingHead head" : "row head"}>
          {headings.map(({ id, label }) => {
            const active = column === id;
            const ascending = direction === "asc";
            const next = active && ascending ? "desc" : "asc";
            return (
              <b key={id}>
                <button
                  type="button"
                  className="sort-heading"
                  data-active={active}
                  aria-label={
                    label +
                    (active
                      ? ascending
                        ? ", sorted ascending"
                        : ", sorted descending"
                      : "") +
                    ". Sort " +
                    (next === "asc" ? "ascending" : "descending")
                  }
                  onClick={() => setSort(id + ":" + next)}
                >
                  {label}{" "}
                  <span aria-hidden="true">
                    {active ? (ascending ? "↑" : "↓") : "↕"}
                  </span>
                </button>
              </b>
            );
          })}
          {contracts && <b>Actions</b>}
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
