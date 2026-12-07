import { describe, expect, it, vi } from "vitest";
import { loadCSV } from "../src/data/loaders";

function mockCSV(csv: string) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(csv));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("loadCSV", () => {
  it("fetches the requested URL and parses records", async () => {
    const fetchMock = mockCSV(
      "Index,First Name,Last Name\n1,Anna,Example\n2,David,Sample",
    );

    const records = await loadCSV("/data/people_table.csv");

    expect(fetchMock).toHaveBeenCalledWith("/data/people_table.csv");
    expect(records).toEqual([
      { Index: "1", "First Name": "Anna", "Last Name": "Example" },
      { Index: "2", "First Name": "David", "Last Name": "Sample" },
    ]);
  });

  it("preserves leading zeros and other string values", async () => {
    mockCSV("Index,First Name,Last Name\n001,Anna,Example");

    const records = await loadCSV("/people.csv");

    expect(records[0].Index).toBe("001");
  });

  it("handles quoted fields containing commas", async () => {
    mockCSV('Index,Place\n1,"Vienna, Austria"');

    expect(await loadCSV("/people.csv")).toEqual([
      { Index: "1", Place: "Vienna, Austria" },
    ]);
  });

  it("skips empty lines", async () => {
    mockCSV("Index,Name\n1,Anna\n\n2,David\n");

    expect(await loadCSV("/people.csv")).toEqual([
      { Index: "1", Name: "Anna" },
      { Index: "2", Name: "David" },
    ]);
  });

  it("returns no records for a header-only CSV", async () => {
    mockCSV("Index,First Name,Last Name\n");

    expect(await loadCSV("/people.csv")).toEqual([]);
  });

  it("rejects when fetching fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error")),
    );

    await expect(loadCSV("/people.csv")).rejects.toThrow("Network error");
  });

  it("rejects when reading the response fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        text: vi.fn().mockRejectedValue(new Error("Response read failed")),
      }),
    );

    await expect(loadCSV("/people.csv")).rejects.toThrow(
      "Response read failed",
    );
  });
});
