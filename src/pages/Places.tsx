import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import PlaceList from "../components/PlaceList";
import MapView from "../components/MapView";
import { loadCSV } from "../data/loaders";
import type { PlaceRecord } from "../data/types";
import "./Home.css";
import "./Places.css";

/**
 * Loads places and filters them by text, type, and current country.
 * Shares filtered records and selection between the place list and map;
 * a selection hidden by the filters is not highlighted or centered.
 */
export default function Places() {
  const [places, setPlaces] = useState<PlaceRecord[]>([]);
  const [selected, setSelected] = useState<PlaceRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [type, setType] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadCSV<PlaceRecord>(`${import.meta.env.BASE_URL}data/place_table.csv`)
      .then((data) => { if (active) setPlaces(data); })
      .catch(() => {
        if (active) setError("The place records could not be loaded. Please refresh the page to try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const types = useMemo(() => [...new Set(places.map((place) => place.Type).filter((value): value is string => Boolean(value)))].sort(), [places]);
  const countries = useMemo(() => [...new Set(places.map((place) => place["Current Country"]).filter(Boolean))].sort(), [places]);
  const filteredPlaces = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return places.filter((place) =>
      [place.Name, place.Type, place.Subtype, place["Current Country"]].filter(Boolean).join(" ").toLocaleLowerCase().includes(query)
      && (!type || place.Type === type)
      && (!country || place["Current Country"] === country),
    ).sort((a, b) => a.Name.localeCompare(b.Name));
  }, [places, searchTerm, type, country]);
  const visibleSelection = selected && filteredPlaces.some((place) => place.LID === selected.LID) ? selected : null;

  function clearFilters() {
    setSearchTerm("");
    setType("");
    setCountry("");
  }

  return (
    <div className="home-page places-page">
      <a className="home-skip-link" href="#/places" onClick={(event) => {
        event.preventDefault();
        document.getElementById("places-main")?.focus();
      }}>Skip to content</a>
      <Navbar variant="home" />
      <main id="places-main" className="places-main" tabIndex={-1}>
        <header className="places-heading">
          <h1>Places</h1>
          <p>Explore historical locations through an interactive map. Search for a city,<br className="places-desktop-break" /> camp, ghetto, or other significant site.</p>
        </header>
        <div className="places-layout">
          <section className="places-sidebar" aria-label="Search and browse places">
            <div className="places-tools">
              <label className="places-search">
                <span className="places-sr-only">Search for a location</span>
                <input type="search" placeholder="Search for a location…" value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)} />
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
                </svg>
              </label>
              <label>
                <span className="places-sr-only">Location type</span>
                <select value={type} onChange={(event) => setType(event.target.value)}>
                  <option value="">All location types</option>
                  {types.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label>
                <span className="places-sr-only">Country</span>
                <select value={country} onChange={(event) => setCountry(event.target.value)}>
                  <option value="">All countries</option>
                  {countries.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <button className="places-clear" type="button" onClick={clearFilters}>Clear filters</button>
            </div>
            <p className="places-count" role="status">{loading ? "Loading places…" : error ? "Records unavailable" : `Showing ${filteredPlaces.length.toLocaleString()} ${filteredPlaces.length === 1 ? "location" : "locations"}`}</p>
            <div className="places-results">
              {error ? <p className="places-message" role="alert">{error}</p> : !loading && !filteredPlaces.length ? (
                <div className="places-message"><h2>No places found</h2><p>Try another location or clear your filters.</p></div>
              ) : <PlaceList places={filteredPlaces} selectedId={visibleSelection?.LID} onSelect={setSelected} />}
            </div>
          </section>
          <section className="places-map-panel" aria-label="Map of historical locations">
            <MapView places={filteredPlaces} selected={visibleSelection} onSelect={setSelected} />
            <p className="places-map-hint">Select a place in the list or on the map to explore its location. Places without coordinates appear in the list only.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
