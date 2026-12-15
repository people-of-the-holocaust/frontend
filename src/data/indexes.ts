import type { ActivityIndex, ActivityRecord } from "./types";

/**
 * Groups activities by subject person ID for profile lookups.
 *
 * @param activities - Rows from the activity CSV.
 * @returns Activities keyed by decimal person ID, preserving row order.
 * @remarks
 * Missing IDs are skipped. IDs are normalized with `parseInt(id, 10)`, so
 * leading zeros are removed; malformed nonempty IDs may produce a `"NaN"` key.
 */
export function buildActivityIndex(
  activities: ActivityRecord[],
): ActivityIndex {
  const map: ActivityIndex = {};

  activities.forEach((act) => {
    if (!act.personSubjID) return;

    const id = String(parseInt(act.personSubjID, 10));

    if (!map[id]) {
      map[id] = [];
    }

    map[id].push(act);
  });

  return map;
}

/**
 * Groups activities by place ID, preserving row order within each group.
 *
 * @param activities - Rows from the activity CSV.
 * @returns Activities keyed by decimal place ID.
 * @remarks
 * Missing IDs are skipped. Like {@link buildActivityIndex}, this normalizes
 * IDs with `parseInt(id, 10)` rather than validating them.
 */
export function buildPlaceIndex(activities: ActivityRecord[]): ActivityIndex {
  const map: ActivityIndex = {};

  activities.forEach((act) => {
    if (!act.placeID) return;

    const id = String(parseInt(act.placeID, 10));

    if (!map[id]) {
      map[id] = [];
    }

    map[id].push(act);
  });

  return map;
}

