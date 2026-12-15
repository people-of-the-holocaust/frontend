import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import BackToTop from "../components/BackToTop";
import PeopleList from "../components/PeopleList";
import { loadCSV } from "../data/loaders";
import type { PersonRecord } from "../data/types";
import "./Home.css";
import "./People.css";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** Groups names by accent-normalized A–Z initial, with other initials under `#`. */
function firstNameInitial(person: PersonRecord) {
  const initial = (person["First Name"] || "").trim()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase().charAt(0);
  return LETTERS.includes(initial) ? initial : "#";
}

/**
 * Loads the people CSV into a searchable, name-sorted directory.
 * Groups results by first-name initial and tracks the visible alphabet section.
 */
export default function People() {
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState("asc");
  const [activeLetter, setActiveLetter] = useState("");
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

  const letterOrder = sort === "asc" ? [...LETTERS, "#"] : [...LETTERS, "#"].reverse();
  const groups = useMemo(() => {
    const byLetter = new Map<string, PersonRecord[]>();
    for (const person of filteredPeople) {
      const letter = firstNameInitial(person);
      const group = byLetter.get(letter);
      if (group) group.push(person);
      else byLetter.set(letter, [person]);
    }
    const order = sort === "asc" ? [...LETTERS, "#"] : [...LETTERS, "#"].reverse();
    return order.filter((letter) => byLetter.has(letter))
      .map((letter) => ({ letter, people: byLetter.get(letter)! }));
  }, [filteredPeople, sort]);

  useEffect(() => {
    function updateActiveLetter() {
      let current = groups[0]?.letter || "";
      for (const { letter } of groups) {
        const heading = document.getElementById(`people-letter-${letter}`);
        if (heading && heading.getBoundingClientRect().top <= 100) current = letter;
      }
      setActiveLetter(current);
    }
    updateActiveLetter();
    window.addEventListener("scroll", updateActiveLetter, { passive: true });
    window.addEventListener("resize", updateActiveLetter);
    return () => {
      window.removeEventListener("scroll", updateActiveLetter);
      window.removeEventListener("resize", updateActiveLetter);
    };
  }, [groups]);

  function jumpToLetter(letter: string) {
    const heading = document.getElementById(`people-letter-${letter}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }

  function clearSearch() {
    setSearchTerm("");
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
              value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
            </svg>
          </label>
        </section>

        <div className="people-results-bar">
          <p role="status">{loading ? "Loading people…" : error ? "Records unavailable" : `Showing ${filteredPeople.length.toLocaleString()} ${filteredPeople.length === 1 ? "person" : "people"}`}</p>
          <label className="people-sort">
            <span className="people-sr-only">Sort people by name</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="asc">Sort by: Name (A–Z)</option>
              <option value="desc">Sort by: Name (Z–A)</option>
            </select>
          </label>
        </div>

        {error ? <p className="people-message" role="alert">{error}</p> : !loading && !filteredPeople.length ? (
          <div className="people-message"><h2>No people found</h2><p>Try another name, location, or keyword.</p><button type="button" onClick={clearSearch}>Clear search</button></div>
        ) : !loading && (
          <div className="people-directory">
            <div className="people-sections">
              {groups.map(({ letter, people: groupPeople }) => (
                <section key={letter} className="people-letter-section" aria-labelledby={`people-letter-${letter}`}>
                  <h2 id={`people-letter-${letter}`} className="people-letter-heading" tabIndex={-1}>{letter}</h2>
                  <PeopleList people={groupPeople} />
                </section>
              ))}
            </div>
            <nav className="people-alphabet" aria-label="Jump to first-name initial">
              {letterOrder.map((letter) => (
                <button key={letter} type="button" disabled={!groups.some((group) => group.letter === letter)}
                  aria-current={activeLetter === letter ? "location" : undefined}
                  aria-label={letter === "#" ? "Jump to other first names" : `Jump to first names starting with ${letter}`}
                  onClick={() => jumpToLetter(letter)}>
                  {letter}
                </button>
              ))}
            </nav>
          </div>
        )}

      </main>
      <BackToTop targetId="people-main" />
    </div>
  );
}
