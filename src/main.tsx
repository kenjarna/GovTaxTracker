import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import { Overview } from "./Overview";
import { Sources } from "./Sources";
import { Explorer } from "./Explorer";
import type { Spending, Filing } from "./model";
import "./style.css";

const Coverage = lazy(() => import("./Coverage"));
async function load<T>(filename: string): Promise<T[]> {
  const response = await fetch("data/" + filename + ".json");
  if (!response.ok) throw Error(filename);
  return response.json();
}
function App() {
  const { pathname } = useLocation();
  const section = pathname.split("/")[1] || "map";
  const [transfers, setTransfers] = useState(false);
  const [data, setData] = useState<{
    spending: Spending[];
    contracts: Filing[];
  }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    Promise.all([load<Spending>("indy"), load<Filing>("contracts")])
      .then(([spending, contracts]) => setData({ spending, contracts }))
      .catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    scrollTo(0, 0);
    document.querySelector<HTMLDialogElement>(".reader")?.close();
  }, [pathname]);
  return (
    <>
      <header>
        <div className="wrap line">
          <a href="#map" className="brand">
            <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
              <rect width="34" height="34" rx="9" fill="#194bb0" />
              <path
                fill="white"
                d="M5 13L17 6 29 13V14H5ZM6 26V24H28V26ZM8 16H11V23H8ZM15.5 16H18.5V23H15.5ZM23 16H26V23H23Z"
              />
            </svg>
            GovTaxTracker
          </a>
          <nav>
            {["Map", "Overview", "Spending", "Contracts", "Sources"].map(
              (label) => {
                const key = label.toLowerCase();
                return (
                  <a
                    key={key}
                    className={section === key ? "active" : ""}
                    aria-current={section === key ? "page" : undefined}
                    href={"#" + key}
                  >
                    {label}
                  </a>
                );
              },
            )}
          </nav>
        </div>
      </header>
      <main id="main">
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback="Loading map…">
                <Coverage />
              </Suspense>
            }
          />
          <Route
            path="/map"
            element={
              <Suspense fallback="Loading map…">
                <Coverage />
              </Suspense>
            }
          />
          <Route path="/sources" element={<Sources />} />
          {data && (
            <Route
              path="/spending/:category?"
              element={
                <Explorer key={pathname} kind="spending" rows={data.spending} />
              }
            />
          )}
          {data && (
            <Route
              path="/contracts"
              element={
                <Explorer
                  key={pathname}
                  kind="contracts"
                  rows={data.contracts}
                />
              }
            />
          )}
          <Route
            path="*"
            element={
              data ? (
                <Overview
                  rows={data.spending}
                  transfers={transfers}
                  toggle={() => setTransfers(!transfers)}
                />
              ) : failed ? (
                "Could not load the local records. Check the site files and reload."
              ) : (
                "Loading local records…"
              )
            }
          />
        </Routes>
      </main>
      <footer className="wrap line">
        <span>GovTaxTracker · Indianapolis, Indiana</span>
        <a href="#sources">Data &amp; methodology ↗</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
