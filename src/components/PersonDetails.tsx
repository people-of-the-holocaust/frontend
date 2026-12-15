import type { ActivityRecord, PersonRecord } from "../data/types";

/** Person and preselected activities for the compact detail view. */
export type PersonDetailsProps = {
  /** Selected person; null displays a selection prompt. */
  person: PersonRecord | null;
  /** Activities already matched to this person by the caller. */
  activities: ActivityRecord[];
};

/**
 * Displays a compact person summary and activities.
 * The routed profile page uses its own layout instead of this component.
 */
export default function PersonDetails({
  person,
  activities,
}: PersonDetailsProps) {
  if (!person) {
    return <div style={{ width: "60%" }}>Select a person</div>;
  }

  return (
    <div id="person-details" className="person-details">
      <h2>
        {person["First Name"]} {person["Last Name"]}
      </h2>

      <p>{person.Place}</p>

      <h3 style={{ marginTop: "1.5rem" }}>Activities</h3>

      {activities.length === 0 && <p>No activities found</p>}

      {activities.map((act, index) => (
        <div key={index} className="activity">
          {act.action} {act.details}
        </div>
      ))}
    </div>
  );
}

