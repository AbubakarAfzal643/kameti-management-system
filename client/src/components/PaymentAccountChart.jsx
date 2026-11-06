import { lazy, Suspense, useMemo } from "react";
import { PAYMENT_ACCOUNT_HOLDER, PAYMENT_ACCOUNTS } from "../utils/paymentCollection.js";

const ReactApexChart = lazy(() => import("react-apexcharts"));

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
  const series = accounts.map((account) => account.amount);
  const options = useMemo(() => ({
    chart: {
      type: "donut",
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 650,
        animateGradually: { enabled: false },
        dynamicAnimation: { enabled: true, speed: 450 },
      },
      toolbar: { show: false },
      foreColor: "#A8B6B5",
    },
    labels: PAYMENT_ACCOUNTS.map((account) => account.name),
    colors: PAYMENT_ACCOUNTS.map((account) => account.color),
    plotOptions: {
      pie: {
        borderRadius: 12,
        spacing: 5,
        donut: {
          size: "68%",
          labels: {
            show: true,
            name: { show: true, color: "#A8B6B5", fontSize: "11px" },
            value: {
              show: true,
              color: "#F3F6F5",
              fontSize: "17px",
              fontWeight: 800,
              formatter: (value) => `PKR ${Number(value).toLocaleString()}`,
            },
            total: {
              show: true,
              label: "Total Collected",
              color: "#A8B6B5",
              fontSize: "11px",
              formatter: () => `PKR ${accountTotal.toLocaleString()}`,
            },
          },
        },
      },
    },
    stroke: { width: 0 },
    dataLabels: { enabled: false },
    legend: { show: false },
    tooltip: {
      y: { formatter: (value) => `PKR ${Number(value).toLocaleString()}` },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { height: 260 },
        },
      },
    ],
  }), [accountTotal]);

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

      <div className="grid grid-cols-1 items-center gap-4 min-[480px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div
          id="payment-account-chart"
          className="w-full max-w-[420px] mx-auto"
          role="img"
          aria-label={`Donut chart showing PKR ${accountTotal.toLocaleString()} across four payment accounts`}
        >
          <Suspense
            fallback={
              <div
                className="h-[280px] animate-pulse rounded-2xl bg-white/[0.025]"
                aria-label="Loading payment chart"
              />
            }
          >
            <ReactApexChart
              options={options}
              series={series}
              type="donut"
              width="100%"
              height={280}
            />
          </Suspense>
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
