import test from "node:test";
import assert from "node:assert/strict";
import {
  getPaidMemberIds,
  getPaymentMonthLabel,
  PAYMENT_MONTHS,
} from "./paymentMonths.js";
import { PAYMENT_AMOUNTS } from "./paymentCollection.js";

test("payment schedule contains the 11 requested consecutive months", () => {
  assert.deepEqual(
    PAYMENT_MONTHS.map(({ value }) => value),
    [
      "2026-11", "2026-12", "2027-01", "2027-02",
      "2027-03", "2027-04", "2027-05", "2027-06",
      "2027-07", "2027-08", "2027-09",
    ]
  );
  assert.equal(getPaymentMonthLabel("2026-11"), "November 2026");
  assert.equal(getPaymentMonthLabel("2027-10"), "Month not assigned");
  assert.deepEqual(PAYMENT_AMOUNTS, [10000, 15000, 20000]);
});

test("paid status is isolated to the selected month and requires a member-linked record", () => {
  const records = [
    { memberId: "member-1", month: "2026-11" },
    { memberId: "member-2", month: "2026-12" },
    { name: "Unassigned legacy record" },
  ];

  assert.deepEqual([...getPaidMemberIds(records, "2026-11")], ["member-1"]);
  assert.deepEqual([...getPaidMemberIds(records, "2026-12")], ["member-2"]);
  assert.deepEqual([...getPaidMemberIds(records, "2027-01")], []);
});
