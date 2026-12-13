// Function that creates the individual records for each place in the place_table.csv

import type { PlaceRecord } from "../data/types";

type PlaceListProps = {
  places: PlaceRecord[];
  onSelect: (place: PlaceRecord) => void;
  selectedId?: string;
};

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
