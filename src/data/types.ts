/** A CSV row keyed by its original column headers; values remain strings. */
export type CsvRecord = Record<string, string>;

/** A row from `people_table.csv`, retaining additional CSV columns. */
export type PersonRecord = CsvRecord & {
  /** Person identifier used in profile URLs and activity lookups. */
  Index: string;
  "First Name": string;
  "Last Name": string;
  Place?: string;
};

/** A row from `place_table.csv`, retaining additional CSV columns. */
export type PlaceRecord = CsvRecord & {
  /** Place identifier corresponding to an activity's `placeID`. */
  LID: string;
  Name: string;
  Type?: string;
  Subtype?: string;
  "Current Country": string;
};

/** A historical activity row linking a subject person to a place when known. */
export type ActivityRecord = CsvRecord & {
  /** Subject person's ID, matched to a normalized `PersonRecord.Index`. */
  personSubjID?: string;
  /** Location ID, matched to a normalized `PlaceRecord.LID`. */
  placeID?: string;
  action?: string;
  details?: string;
};

/** Activity groups keyed by normalized person or place ID. */
export type ActivityIndex = Record<string, ActivityRecord[]>;

/** Location fields used by the map; coordinates are parsed from strings. */
export type MapRecord = {
  Name?: string;
  /** Latitude in decimal degrees; invalid or absent values omit the marker. */
  Latitude?: string;
  /** Longitude in decimal degrees; invalid or absent values omit the marker. */
  Longitude?: string;
  Type?: string;
  Subtype?: string;
  "Current Country"?: string;
};

/** Shape of the fallback `public/data/mapdata.json` response. */
export type MapDataResponse = {
  "Map Data": MapRecord[];
};
