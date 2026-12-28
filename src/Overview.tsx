import { groups, sum, compact, money, included, type Spending } from "./model";
export function Overview({
  rows,
  transfers,
  toggle,
}: {
  rows: Spending[];
  transfers: boolean;
  toggle: () => void;
}) {
  const visible = included(rows, transfers);
  const total = sum(visible);
  let offset = 0;
  const slices = groups
    .map(([category, label, color], index) => {
      const amount = sum(visible.filter((r) => r.category === category));
      const pct = (amount * 100) / total;
      const slice = { index, label, color, amount, pct, offset };
      offset += pct;
      return slice;
    })
    .filter((s) => s.amount);
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <small>INDIANA &nbsp; / &nbsp; 2025 FINANCIAL REPORT</small>
          <h1>Indianapolis</h1>
          <p>Explore how the city spent public money in 2025.</p>
        </div>
      </div>
      <div className="wrap body">
        <section>
          <div className="line">
            <h2>Where the money went</h2>
            <label>
              <input type="checkbox" checked={transfers} onChange={toggle} />
              Include transfers
            </label>
          </div>
          <div className="chart">
            <div className="ring">
              <svg viewBox="0 0 200 200" aria-hidden="true">
                {slices.map((s) => (
                  <circle
                    key={s.index}
                    cx="100"
                    cy="100"
                    r="83"
                    fill="none"
                    stroke={s.color}
                    strokeWidth="26"
                    pathLength="100"
                    strokeDasharray={Math.max(0, s.pct - 0.38) + " 100"}
                    strokeDashoffset={-s.offset}
                  />
                ))}
              </svg>
              <div title={money(total)}>
                <strong>{compact(total)}</strong>
                {transfers ? "Total disbursements" : "Total spending"}
              </div>
            </div>
            <div className="key">
              {slices.map((s) => (
                <a
                  key={s.index}
                  className="legend"
                  href={"#spending/" + s.index}
                  title={money(s.amount)}
                >
                  <i style={{ background: s.color }} />
                  <b>{s.label}</b>
                  <strong>{compact(s.amount)}</strong>
                  <span>{s.pct.toFixed(1)}%</span>
                  <em>›</em>
                </a>
              ))}
            </div>
          </div>
          <div className="line note">
            <span>
              {transfers ? "Includes" : "Excludes"}{" "}
              {compact(sum(rows) - sum(included(rows, false)))} moved between
              funds.
            </span>
            <a href="#sources">Source: Indiana Gateway ↗</a>
          </div>
        </section>
        <div className="line">
          <h2>Explore the records</h2>
        </div>
        <div className="cards">
          <a href="#spending">
            <small>2025</small>
            <h3>Spending by fund →</h3>Search {rows.length} entries by fund or
            expense.
          </a>
          <a href="#contracts">
            <small>2026</small>
            <h3>Vendor contracts →</h3>Browse 14 filings, including amendments.
          </a>
        </div>
      </div>
    </>
  );
}
