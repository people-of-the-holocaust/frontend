import Papa from "papaparse";
import type { CsvRecord } from "./types";

/**
 * Fetches a CSV and turns its header row into object keys, skipping empty lines.
 *
 * @typeParam T - Expected row shape; this is not validated at runtime.
 * @param url - CSV URL, usually under Vite's base URL plus `data/`.
 * @returns Parsed rows with values left as strings.
 * @remarks
 * HTTP status codes and Papa Parse's reported row errors are not checked.
 * Fetch, response-reading, and parser callback failures reject the promise.
 */
export async function loadCSV<T extends CsvRecord = CsvRecord>(
  url: string,
): Promise<T[]> {
  const res = await fetch(url);
  const text = await res.text();

  return new Promise((resolve, reject) => {
    Papa.parse<T>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: reject,
    });
  });
}
