import test from "node:test";
import assert from "node:assert/strict";
import { computeConfigSummary } from "../services/kametiService.js";

test("11 members paying Rs. 20,000 produce an 11-month cycle and Rs. 220,000 payout", () => {
  const summary = computeConfigSummary(
    {
      memberLimit: 11,
      monthlyContributionPaisa: 2_000_000,
      firstPayoutDate: "2026-11-10",
    },
    11
  );

  assert.equal(summary.totalMembers, 11);
  assert.equal(summary.durationMonths, 11);
  assert.equal(summary.expectedMonthlyCollectionPaisa, 22_000_000);
  assert.equal(summary.expectedGrossPayoutPaisa, 22_000_000);
  assert.equal(summary.expectedGrossPayoutLabel, "Rs. 220,000");
  assert.equal(summary.totalScheduledContributionsPaisa, 242_000_000);
  assert.equal(summary.estimatedCycleCompletionDate, "2027-09-10");
});
