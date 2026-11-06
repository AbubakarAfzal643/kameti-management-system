import { PAYMENT_MONTHS } from "../utils/paymentMonths.js";

export default function PaymentMonthSelect({ value, onChange, className = "" }) {
  return (
    <label className={`flex items-center gap-2 text-xs font-semibold text-slate-300 ${className}`}>
      <span className="shrink-0">Payment month</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input-clean min-w-0 py-2"
        aria-label="Payment month"
      >
        {PAYMENT_MONTHS.map((month) => (
          <option key={month.value} value={month.value}>
            {month.label}
          </option>
        ))}
      </select>
    </label>
  );
}
