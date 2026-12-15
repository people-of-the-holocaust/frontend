import type { PlaceRecord } from "../data/types";

/** Records and controlled selection for the place list. */
export type PlaceListProps = {
  /** Already filtered and sorted records; their order is preserved. */
  places: PlaceRecord[];
  /** Called when a place button is activated. */
  onSelect: (place: PlaceRecord) => void;
  /** Original `LID` of the place to highlight. */
  selectedId?: string;
};

/** Displays selectable place buttons with accessible pressed-state feedback. */
export default function PlaceList({
  places,
  onSelect,
  selectedId,
}: PlaceListProps) {
  return (
    <ul className="places-list">
      {places.map((place) => (
        <li key={place.LID}>
          <button
            type="button"
            className={`places-record${selectedId === place.LID ? " is-selected" : ""}`}
            aria-pressed={selectedId === place.LID}
            onClick={() => onSelect(place)}
          >
            <span className="places-record-name">{place.Name}</span>
            {place.Type && (
              <span className="places-record-meta">{place.Type}</span>
            )}
            <span className="places-record-arrow" aria-hidden="true">
              {" "}
              →{" "}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
