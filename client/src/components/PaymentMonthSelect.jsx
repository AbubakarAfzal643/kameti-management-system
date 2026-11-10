import CustomDropdown from "./CustomDropdown.jsx";
import { PAYMENT_MONTHS } from "../utils/paymentMonths.js";

export default function PaymentMonthSelect({ value, onChange, className = "" }) {
  return (
    <div className={`flex min-w-0 flex-nowrap items-center gap-2 text-xs font-semibold text-slate-300 ${className}`}>
      <span className="shrink-0">Payment month</span>
      <CustomDropdown
        value={value}
        onChange={onChange}
        options={PAYMENT_MONTHS}
        placeholder="Payment month"
        searchable={false}
        className="payment-month-picker !w-48 sm:!w-56 max-w-full shrink-0"
      />
    </div>
  );
}
