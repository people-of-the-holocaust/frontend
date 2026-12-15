import type { ActivityRecord, PlaceRecord } from "../data/types";

/** Place and preselected activities for the compact detail view. */
export type PlaceDetailsProps = {
  /** Selected place; null displays a selection prompt. */
  place: PlaceRecord | null;
  /** Activities already matched to this place by the caller. */
  activities: ActivityRecord[];
};

/**
 * Displays place metadata and activities.
 * The current Places page uses the map rather than this detail view.
 */
export default function PlaceDetails({ place, activities }: PlaceDetailsProps) {
  if (!place) {
    return <div>Select a place</div>;
  }

  return (
    <div>
      <h2>{place.Name}</h2>

      <p>
        {place.Type} {place.Subtype && `- ${place.Subtype}`}
      </p>

      <p>{place["Current Country"]}</p>

      <h3 style={{ marginTop: "1.5rem" }}> Activities </h3>

      {activities.length === 0 && <p>No activities found</p>}

      {activities.map((a, i) => (
        <div key={i} className="activity">
          {a.action} {a.details}
        </div>
      ))}
    </div>
  );
}

