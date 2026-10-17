import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { addMonthsISO, dateWithDayISO } from "./dates.js";

describe("dates", () => {
  it("adds months and clamps end-of-month days", () => {
    assert.equal(addMonthsISO("2026-01-31", 1), "2026-02-28");
    assert.equal(addMonthsISO("2026-10-17", 1), "2026-11-17");
  });

  it("builds due dates from a due day", () => {
    assert.equal(dateWithDayISO("2026-02-01", 31), "2026-02-28");
    assert.equal(dateWithDayISO("2026-03-01", 5), "2026-03-05");
  });
});
