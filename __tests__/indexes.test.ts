import { describe, expect, it } from "vitest";
import { buildActivityIndex, buildPlaceIndex } from "../src/data/indexes";
import type { ActivityRecord } from "../src/data/types";

const cases = [
  {
    name: "buildActivityIndex",
    build: buildActivityIndex,
    field: "personSubjID",
  },
  {
    name: "buildPlaceIndex",
    build: buildPlaceIndex,
    field: "placeID",
  },
] as const;

describe.each(cases)("$name", ({ build, field }) => {
  it("returns an empty index for no activities", () => {
    expect(build([])).toEqual({});
  });

  it("groups activities by ID and preserves their order", () => {
    const first: ActivityRecord = {
      [field]: "1",
      action: "First event",
    };
    const second: ActivityRecord = {
      [field]: "2",
      action: "Another event",
    };
    const third: ActivityRecord = {
      [field]: "1",
      action: "Later event",
    };

    expect(build([first, second, third])).toEqual({
      "1": [first, third],
      "2": [second],
    });
  });

  it("normalizes leading zeros in IDs", () => {
    const first: ActivityRecord = { [field]: "001", action: "First" };
    const second: ActivityRecord = { [field]: "1", action: "Second" };

    expect(build([first, second])).toEqual({
      "1": [first, second],
    });
  });

  it("skips activities with missing or empty IDs", () => {
    const valid: ActivityRecord = { [field]: "3", action: "Recorded" };

    expect(
      build([
        { action: "Missing ID" },
        { [field]: "", action: "Empty ID" },
        valid,
      ]),
    ).toEqual({
      "3": [valid],
    });
  });
});
