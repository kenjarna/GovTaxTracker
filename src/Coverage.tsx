import { geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import atlas from "us-atlas/states-albers-10m.json";

const topology = atlas as unknown as Topology<{
  states: GeometryCollection<{ name: string }>;
}>;
const states = feature(topology, topology.objects.states).features;
const path = geoPath();
const indiana = states.find((state) => state.id === "18")!;
const [x, y] = path.centroid(indiana);

export default function Coverage() {
  return (
    <div className="wrap body coverage">
      <small>UNITED STATES &nbsp; / &nbsp; COVERAGE</small>
      <h1>Explore by state</h1>
      <p>Select a blue state to explore local spending and contracts.</p>
      <section className="atlas">
        <div className="geography">
          <svg
            viewBox="-65 0 1040 620"
            aria-label="US coverage map. Only Indiana has records."
            role="group"
          >
            {states
              .filter((state) => state !== indiana)
              .map((state) => (
                <path
                  key={state.id}
                  d={path(state) ?? undefined}
                  className="unavailable"
                >
                  <title>{state.properties.name} · No records yet</title>
                </path>
              ))}
            <a
              href="#overview"
              aria-label="Indiana — open Indianapolis records"
            >
              <title>Indiana · Indianapolis</title>
              <path d={path(indiana) ?? undefined} />
              <circle cx={x} cy={y} r="8" fill="white" />
            </a>
          </svg>
          <div className="map-key">
            <span>Available</span>
            <span>No records yet</span>
          </div>
        </div>
        <div className="locality">
          <small>INDIANA</small>
          <h2>Indianapolis</h2>
          <p>
            Explore the city’s 2025 spending and selected 2026 contract filings.
            Statewide totals aren’t available yet.
          </p>
          <a href="#overview">Explore Indianapolis →</a>
        </div>
      </section>
      <a href="#sources">Map and financial sources ↗</a>
    </div>
  );
}
