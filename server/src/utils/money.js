/** All money is stored as integer paisa (1 PKR = 100 paisa). */

export function rupeesToPaisa(rupees) {
  const n = Number(rupees);
  if (!Number.isFinite(n) || n < 0) {
    throw new Error("Amount must be a non-negative number");
  }
  return Math.round(n * 100);
}

export function paisaToRupeesNumber(paisa) {
  return Math.trunc(Number(paisa) / 100);
}

export function formatPkrFromPaisa(paisa) {
  const rupees = paisaToRupeesNumber(paisa);
  return `Rs. ${rupees.toLocaleString("en-US")}`;
}

export function addPaisa(a, b) {
  return Math.trunc(a) + Math.trunc(b);
}

export function subtractPaisa(a, b) {
  return Math.trunc(a) - Math.trunc(b);
}
