export const PAYMENT_MONTHS = [
  { value: "2026-11", label: "November 2026" },
  { value: "2026-12", label: "December 2026" },
  { value: "2027-01", label: "January 2027" },
  { value: "2027-02", label: "February 2027" },
  { value: "2027-03", label: "March 2027" },
  { value: "2027-04", label: "April 2027" },
  { value: "2027-05", label: "May 2027" },
  { value: "2027-06", label: "June 2027" },
  { value: "2027-07", label: "July 2027" },
  { value: "2027-08", label: "August 2027" },
  { value: "2027-09", label: "September 2027" },
  { value: "2027-10", label: "October 2027" },
];

export const DEFAULT_PAYMENT_MONTH = PAYMENT_MONTHS[0].value;
export const PAYMENT_MONTH_STORAGE_KEY = "kameti_selected_payment_month";

export function getPaymentMonthLabel(month) {
  return PAYMENT_MONTHS.find((item) => item.value === month)?.label || "Month not assigned";
}

export function getPaidMemberIds(records, month) {
  return new Set(
    records
      .filter((record) => record.month === month && record.memberId)
      .map((record) => String(record.memberId))
  );
}
