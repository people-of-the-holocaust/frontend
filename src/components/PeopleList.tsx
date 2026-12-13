// Function that creates the individual records for each person on the people_table.csv

import { Link } from "react-router-dom";
import type { PersonRecord } from "../data/types";

type PeopleListProps = {
  people: PersonRecord[];
};

export default function PeopleList({ people }: PeopleListProps) {
  return (
    <div className="people-grid">
      {people.map((person) => (
        <Link key={person.Index} to={`/people/${encodeURIComponent(person.Index)}`}
          className="people-card">
          <span className="people-card-copy">
            <span className="people-card-name">
              {[person["First Name"], person["Middle Name"], person["Last Name"]].filter(Boolean).join(" ") || "Unnamed record"}
            </span>
            <span className="people-card-meta">{[person.Title, person.Designation].filter(Boolean).join(" · ") || "Historical record"}</span>
            {person.Organization && <span className="people-card-meta">{person.Organization}</span>}
            {person.Place && <span className="people-card-location">{person.Place}</span>}
            <span className="people-card-action">View record</span>
            <span className="people-card-arrow" aria-hidden="true">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
