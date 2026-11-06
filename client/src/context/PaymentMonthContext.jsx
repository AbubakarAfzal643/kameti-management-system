import { createContext, useContext, useMemo, useState } from "react";
import {
  DEFAULT_PAYMENT_MONTH,
  PAYMENT_MONTHS,
  PAYMENT_MONTH_STORAGE_KEY,
} from "../utils/paymentMonths.js";

const PaymentMonthContext = createContext(null);

function getInitialMonth() {
  const savedMonth = localStorage.getItem(PAYMENT_MONTH_STORAGE_KEY);
  return PAYMENT_MONTHS.some((month) => month.value === savedMonth)
    ? savedMonth
    : DEFAULT_PAYMENT_MONTH;
}

export function PaymentMonthProvider({ children }) {
  const [selectedMonth, setSelectedMonth] = useState(getInitialMonth);

  function selectMonth(month) {
    if (!PAYMENT_MONTHS.some((item) => item.value === month)) {
      throw new Error("Choose a month from the Kameti payment schedule.");
    }
    localStorage.setItem(PAYMENT_MONTH_STORAGE_KEY, month);
    setSelectedMonth(month);
  }

  const value = useMemo(() => ({ selectedMonth, setSelectedMonth: selectMonth }), [selectedMonth]);

  return (
    <PaymentMonthContext.Provider value={value}>
      {children}
    </PaymentMonthContext.Provider>
  );
}

export function usePaymentMonth() {
  const context = useContext(PaymentMonthContext);
  if (!context) throw new Error("usePaymentMonth must be used within PaymentMonthProvider.");
  return context;
}
