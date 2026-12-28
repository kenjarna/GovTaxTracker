import { geoPath, geoAlbersUsa } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { useSearchParams } from "react-router-dom";
import atlas from "us-atlas/counties-albers-10m.json";

const topology = atlas as unknown as Topology<{
  states: GeometryCollection<{ name: string }>;
  counties: GeometryCollection<{ name: string }>;
}>;
const states = feature(topology, topology.objects.states).features;
const counties = feature(topology, topology.objects.counties).features;
const path = geoPath();
const project = geoAlbersUsa().scale(1300).translate([487.5, 305]);
const jurisdictions = [
  { state: "18", county: "18097", name: "Indianapolis", route: "#overview",
    coordinates: [-86.1581, 39.7684] as [number, number] },
];

export default function Coverage() {
  const [params, setParams] = useSearchParams();
  const state = states.find((item) => item.id === params.get("state") &&
    jurisdictions.some((place) => place.state === item.id));
  const local = jurisdictions.filter((place) => place.state === state?.id);
  const bounds = state ? path.bounds(state) : null;
  const viewBox = bounds
    ? [bounds[0][0] - 12, bounds[0][1] - 12,
       bounds[1][0] - bounds[0][0] + 24, bounds[1][1] - bounds[0][1] + 24].join(" ")
    : "-65 0 1040 620";
  return (
    <div className="wrap body coverage">
      <small>UNITED STATES &nbsp; / &nbsp; COVERAGE</small>
      <h1>{state ? `Explore ${state.properties.name}` : "Explore by state"}</h1>
      <p>{state ? "Select an available local government to explore its records."
        : "Select a state with available data to explore local spending and contracts."}</p>
      {state && <button onClick={() => setParams({})}>← All states</button>}
      <section className="atlas">
        <div className="geography">
          <svg viewBox={viewBox} aria-label={state ? `${state.properties.name} county map` : "US coverage map"} role="group">
            {state ? <>
              {counties.filter((county) => String(county.id).startsWith(String(state.id))).map((county) => (
                <path key={county.id} d={path(county) ?? undefined} className="unavailable">
                  <title>{county.properties.name} County · {local.some((place) => place.county === county.id) ? "See local government marker" : "No records yet"}</title>
                </path>
              ))}
              {local.map((place) => {
                const point = project(place.coordinates);
                return point && <a key={place.name} href={place.route} aria-label={`Explore ${place.name}`}>
                  <title>{place.name} · City records</title>
                  <circle cx={point[0]} cy={point[1]} r="5" className="city-marker" />
                </a>;
              })}
            </> : states.map((item) => {
              const available = jurisdictions.some((place) => place.state === item.id);
              return available ? <a key={item.id} href={`#map?state=${item.id}`} aria-label={`Explore ${item.properties.name}`}>
                <title>{item.properties.name} · Available data</title>
                <path d={path(item) ?? undefined} />
              </a> : <path key={item.id} d={path(item) ?? undefined} className="unavailable">
                <title>{item.properties.name} · No records yet</title>
              </path>;
            })}
          </svg>
          <div className="map-key">
            <span>{state ? "Available local government" : "Available data"}</span>
            <span>{state ? "County boundaries" : "No records yet"}</span>
          </div>
        </div>
        <div className="locality">
          <small>{state ? state.properties.name.toUpperCase() : "COVERAGE"}</small>
          <h2>{state ? "Local governments" : "Choose a state"}</h2>
          <p>{state ? "Only listed local governments have records. County and statewide totals are not available yet."
            : "Explore states with published records. More jurisdictions will be added as coverage expands."}</p>
          {state ? local.map((place) => <a key={place.name} href={place.route}>Explore {place.name} →</a>)
            : states.filter((item) => jurisdictions.some((place) => place.state === item.id)).map((item) =>
              <a key={item.id} href={`#map?state=${item.id}`}>Explore {item.properties.name} →</a>)}
        </div>
      </section>
      <a href="#sources">Map and financial sources ↗</a>
    </div>
  );
}
