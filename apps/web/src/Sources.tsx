const gateway = "https://gateway.ifionline.org/";
const files = [
  [
    "funds-2025.txt",
    "Disbursements by Fund",
    "Annual Financial Reports · All units · 2025. Original statewide pipe-delimited file.",
  ],
  [
    "indy.json",
    "Indianapolis spending",
    "Our extract of 861 rows for SBOA unit 49-029.00. Amounts are in cents.",
  ],
  [
    "departments-2025.txt",
    "Disbursements by Fund and Department",
    "City/Town · 2025. Reference only. This file omits Indianapolis Consolidated City.",
  ],
  [
    "AFR.xls",
    "Annual Financial Report file layout",
    "Gateway’s spreadsheet describing the financial data fields.",
  ],
  [
    "contracts.json",
    "Vendor contract listings",
    "Our extract of 14 filings from page 126 for Indianapolis Consolidated City, unit 2425. September–December 2026.",
  ],
  [
    "22751.pdf",
    "Schmidt Associates · Agreement 22751",
    "Marion Superior Court · October 29, 2026 · Gateway record 87761.",
  ],
  [
    "22751-A1.pdf",
    "Schmidt Associates · Amendment 1",
    "December 1, 2026 · Gateway record 88225. See page 1 for the scan allowance change.",
  ],
];
export function Sources() {
  return (
    <div className="wrap body">
      <small>INDIANAPOLIS CONSOLIDATED CITY</small>
      <h1>Sources &amp; methods</h1>
      <p>
        Indiana Gateway for Government Units publishes these local government
        filings. Downloads come from this site’s saved copies.
      </p>
      {files.map(([file, title, info], i) => (
        <section key={file} className="source">
          <h3>{title}</h3>
          <p>{info}</p>
          <a
            href={
              gateway +
              (i >= 4
                ? "public/contract-search/"
                : i === 3
                  ? "guides/downloads/FileLayoutDocumentation_AFR.xls"
                  : "public/download.aspx")
            }
          >
            Indiana Gateway ↗
          </a>
          <a download href={"data/" + file}>
            Download {file.split(".").pop()?.toUpperCase()} ↓
          </a>
        </section>
      ))}
      <h2>Map boundaries</h2>
      <p>
        State and county outlines come from the{" "}
        <a href="https://github.com/topojson/us-atlas">US Atlas</a> Albers map
        based on US Census Bureau boundaries.{" "}
        <a href="map-licenses.txt">Map licenses</a>
      </p>
      <h2>How we count</h2>
      <p>
        The overview groups 2025 disbursements by accounting category and
        excludes outgoing transfers (D704) by default to avoid counting funds
        twice. Shares use the displayed total before rounding. Personnel means
        personal services, and capital investments means capital outlays.
      </p>
      <p>
        Contract links open the Gateway search. Select Indianapolis Consolidated
        City and match the vendor and signing date. Filings can revise earlier
        estimates. We keep these separate from 2025 spending and do not add them
        together.
      </p>
    </div>
  );
}
