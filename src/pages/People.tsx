import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import PeopleList from "../components/PeopleList";
import { loadCSV } from "../data/loaders";
import type { PersonRecord } from "../data/types";
import "./Home.css";
import "./People.css";

const PAGE_SIZE = 12;

export default function People() {
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState("asc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const peopleData = await loadCSV<PersonRecord>(`${import.meta.env.BASE_URL}data/people_table.csv`);
        if (!active) return;
        setPeople(peopleData);
      } catch {
        if (active) setError("The people records could not be loaded. Please refresh the page to try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => { active = false; };
  }, []);

  const filteredPeople = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return people.filter((person) => {
      const searchable = [
        person["First Name"], person["Middle Name"], person["Last Name"],
        person["Alt First Name"], person["Alt Last Name"], person.Place,
        person.Organization, person.Title,
      ].filter(Boolean).join(" ").toLocaleLowerCase();
      return searchable.includes(query);
    }).sort((a, b) => {
      const nameA = `${a["First Name"]} ${a["Last Name"]}`.trim();
      const nameB = `${b["First Name"]} ${b["Last Name"]}`.trim();
      return nameA.localeCompare(nameB) * (sort === "asc" ? 1 : -1);
    });
  }, [people, searchTerm, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredPeople.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visiblePeople = filteredPeople.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function clearSearch() {
    setSearchTerm("");
    setPage(1);
  }

  return (
    <div className="home-page people-page">
      <a className="home-skip-link" href="#/people" onClick={(event) => {
        event.preventDefault();
        document.getElementById("people-main")?.focus();
      }}>Skip to content</a>
      <Navbar variant="home" />
      <main id="people-main" className="people-main" tabIndex={-1}>
        <header className="people-heading">
          <h1>People</h1>
          <p>Explore individuals and their stories. Search and discover the lives<br className="people-desktop-break" /> of those affected by the Holocaust.</p>
        </header>

        <section aria-label="Search people" className="people-tools">
          <label className="people-search">
            <span className="people-sr-only">Search by name, location, or keyword</span>
            <input type="search" placeholder="Search by name, location, or keyword…"
              value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(1); }} />
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
            </svg>
          </label>
        </section>

        <div className="people-results-bar">
          <p role="status">{loading ? "Loading people…" : error ? "Records unavailable" : `Showing ${filteredPeople.length.toLocaleString()} ${filteredPeople.length === 1 ? "person" : "people"}`}</p>
          <label className="people-sort">
            <span className="people-sr-only">Sort people by name</span>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
              <option value="asc">Sort by: Name (A–Z)</option>
              <option value="desc">Sort by: Name (Z–A)</option>
            </select>
          </label>
        </div>

        {error ? <p className="people-message" role="alert">{error}</p> : !loading && !filteredPeople.length ? (
          <div className="people-message"><h2>No people found</h2><p>Try another name, location, or keyword.</p><button type="button" onClick={clearSearch}>Clear search</button></div>
        ) : <PeopleList people={visiblePeople} />}

        {!loading && !error && pageCount > 1 && (
          <nav className="people-pagination" aria-label="People results pages">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>← Previous</button>
            <span>Page {currentPage.toLocaleString()} of {pageCount.toLocaleString()}</span>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next →</button>
          </nav>
        )}

      </main>
    </div>
  );
}
