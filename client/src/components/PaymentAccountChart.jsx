import { PAYMENT_ACCOUNT_HOLDER, PAYMENT_ACCOUNTS } from "../utils/paymentCollection.js";

export default function PaymentAccountChart({ records }) {
  const accounts = PAYMENT_ACCOUNTS.map((account) => ({
    ...account,
    amount: records
      .filter((record) => record.method === account.name)
      .reduce((sum, record) => sum + Number(record.amount || 0), 0),
  }));
  const accountTotal = accounts.reduce((sum, account) => sum + account.amount, 0);
  const hasLegacyRecords = records.some(
    (record) => !PAYMENT_ACCOUNTS.some((account) => account.name === record.method)
  );

  return (
    <div className="card-smooth min-w-0 p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-sm font-bold text-white">Payment account distribution</h2>
        <p className="mt-1 text-xs text-slate-400">
          Read-only collection totals for {PAYMENT_ACCOUNT_HOLDER}
        </p>
        {hasLegacyRecords && (
          <p className="mt-1 text-[11px] text-slate-500">
            Older payments remain in the collection history and are not assigned to these accounts.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 items-center gap-5 min-[480px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[190px]">
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={`Donut chart showing PKR ${accountTotal.toLocaleString()} across four payment accounts`}
            className="h-full w-full -rotate-90"
          >
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="13"
            />
            {accountTotal > 0 &&
              accounts.map((account, index) => {
                const circumference = 2 * Math.PI * 42;
                const segmentLength = (account.amount / accountTotal) * circumference;
                const offset = accounts.slice(0, index).reduce(
                  (sum, previous) => sum + (previous.amount / accountTotal) * circumference,
                  0
                );
                if (!account.amount) return null;
                return (
                  <circle
                    key={account.name}
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke={account.color}
                    strokeWidth="13"
                    strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                    strokeDashoffset={-offset}
                    className="transition-all duration-500"
                  />
                );
              })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              In accounts
            </span>
            <span className="mt-1 max-w-full break-words px-2 text-sm font-extrabold text-white">
              PKR {accountTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {accounts.map((account) => {
            const percentage =
              accountTotal > 0 ? Math.round((account.amount / accountTotal) * 100) : 0;
            return (
              <div
                key={account.name}
                className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: account.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{account.name}</p>
                    <p className="text-[10px] text-slate-400">{percentage}% of account total</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-slate-200">
                  PKR {account.amount.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
