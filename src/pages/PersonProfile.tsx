import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import BackToTop from "../components/BackToTop";
import { loadCSV } from "../data/loaders";
import { buildActivityIndex } from "../data/indexes";
import type { ActivityRecord, PersonRecord } from "../data/types";
import "./Home.css";
import "./People.css";
import "./PersonProfile.css";

/**
 * Loads a person and their historical activities for `/people/:personId`.
 * Matches the original person ID from the route, then normalizes it for
 * activity lookup. Distinguishes loading, fetch failure, and missing records.
 */
export default function PersonProfile() {
  const { personId } = useParams();
  const [person, setPerson] = useState<PersonRecord | null>(null);
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setPerson(null);
    setActivities([]);
    window.scrollTo(0, 0);

    async function loadPerson() {
      try {
        const [people, records] = await Promise.all([
          loadCSV<PersonRecord>(
            `${import.meta.env.BASE_URL}data/people_table.csv`,
          ),
          loadCSV<ActivityRecord>(
            `${import.meta.env.BASE_URL}data/activity_table.csv`,
          ),
        ]);
        if (!active) return;
        const match = people.find((entry) => entry.Index === personId) || null;
        setPerson(match);
        setActivities(
          match
            ? buildActivityIndex(records)[String(parseInt(match.Index, 10))] ||
                []
            : [],
        );
      } catch {
        if (active)
          setError(
            "This record could not be loaded. Please refresh the page to try again.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPerson();
    return () => {
      active = false;
    };
  }, [personId]);

  const name = person
    ? [person["First Name"], person["Middle Name"], person["Last Name"]]
        .filter(Boolean)
        .join(" ") || "Unnamed record"
    : "";
  const facts = person
    ? [
        ["Record type", person.Designation],
        ["Title", person.Title],
        ["Alternative first name", person["Alt First Name"]],
        ["Alternative last name", person["Alt Last Name"]],
        ["Place", person.Place],
        ["Organization", person.Organization],
      ].filter(([, value]) => value?.trim())
    : [];

  return (
    <div className="home-page people-page">
      <a
        className="home-skip-link"
        href={`#/people/${personId}`}
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("person-main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Navbar variant="home" />
      <main id="person-main" className="people-main person-main" tabIndex={-1}>
        <nav className="person-breadcrumb" aria-label="Breadcrumb">
          <Link to="/people">People</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">
            {loading ? "Loading record…" : name || "Record unavailable"}
          </span>
        </nav>

        {loading ? (
          <p role="status">Loading person record…</p>
        ) : error ? (
          <p className="people-message" role="alert">
            {error}
          </p>
        ) : !person ? (
          <section className="people-message">
            <h1>Person not found</h1>
            <p>This record is not in the collection.</p>
            <Link to="/people">Browse people →</Link>
          </section>
        ) : (
          <article>
            <header className="person-heading">
              <p className="person-eyebrow">Person record</p>
              <h1>{name}</h1>
              {facts.length > 0 && (
                <dl className="person-facts">
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </header>
            <section
              className="person-section"
              aria-labelledby="person-activities-title"
            >
              <h2 id="person-activities-title">Historical records</h2>
              <p className="person-record-note">
                Recorded references from the collection’s source material.
              </p>
              {activities.length ? (
                <ul className="person-activities">
                  {activities.map((activity, index) => (
                    <li key={activity.activityID || index}>
                      {[activity.action, activity.details]
                        .filter(Boolean)
                        .join(" ") || "No activity details recorded."}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No activities are recorded for this person.</p>
              )}
            </section>
            <Link className="person-back" to="/people">
              ← Back to people
            </Link>
          </article>
        )}
      </main>
      <BackToTop targetId="person-main" />
    </div>
  );
}
