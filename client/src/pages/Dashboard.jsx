import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Banknote, CalendarClock, UserCheck, Wallet, ArrowUpRight, Shield, User, Receipt } from "lucide-react";
import { fetchDashboard, fetchPaymentCollection } from "../api.js";
import { formatDate, formatMonthYear, formatPkrFromPaisa } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import PaymentAccountChart from "../components/PaymentAccountChart.jsx";
import PaymentMonthSelect from "../components/PaymentMonthSelect.jsx";
import { usePaymentMonth } from "../context/PaymentMonthContext.jsx";
import { getPaidMemberIds } from "../utils/paymentMonths.js";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";

export default function Dashboard() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const { selectedMonth, setSelectedMonth } = usePaymentMonth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [paymentRecordsLoading, setPaymentRecordsLoading] = useState(true);
  const [paymentRecordsError, setPaymentRecordsError] = useState("");
  const base = isAdmin ? "/admin" : "/member";

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch((err) => push(err.message, "error"))
      .finally(() => setLoading(false));
  }, [push]);

  useEffect(() => {
    fetchPaymentCollection()
      .then((response) => {
        if (!Array.isArray(response.records)) {
          throw new Error("The shared payment service returned an invalid record list.");
        }
        setPaymentRecords(response.records);
      })
      .catch((err) => {
        setPaymentRecordsError(err.message);
        push(err.message, "error");
      })
      .finally(() => setPaymentRecordsLoading(false));
  }, [isAdmin, push]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-fadeIn select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-white tracking-tight">Loading dashboard...</p>
          <p className="text-xs text-muted">Retrieving monthly collections & turns</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card-smooth p-10 text-center">
        <p className="font-semibold text-white">Dashboard unavailable</p>
        <p className="mt-2 text-sm text-muted">
          The API could not load Kameti totals. Start the backend and confirm MongoDB Atlas is connected.
        </p>
      </div>
    );
  }

  const { summary, memberPaymentStatus, kameti } = data;
  const paidMemberIds = getPaidMemberIds(paymentRecords, selectedMonth);
  const monthPaymentRecords = paymentRecords.filter((record) => record.month === selectedMonth);
  const totalPaidThisMonthPaisa = Math.round(monthPaymentRecords.reduce(
    (total, record) => total + Number(record.amount || 0),
    0
  ) * 100);
  const totalPaidThisMonthLabel = paymentRecordsLoading
    ? "Loading..."
    : paymentRecordsError
      ? "Unavailable"
      : formatPkrFromPaisa(totalPaidThisMonthPaisa);
  const monthlyCollectionProgressPercent = paymentRecordsLoading || paymentRecordsError
    ? 0
    : summary.expectedMonthlyCollectionPaisa > 0
      ? Math.min(100, Math.round((totalPaidThisMonthPaisa / summary.expectedMonthlyCollectionPaisa) * 100))
      : 0;
  const cards = [
    { label: "Total members", value: summary.totalMembers, icon: Users, color: "text-white bg-emerald-500/15 border border-emerald-500/30" },
    { label: "Monthly contribution", value: summary.monthlyContributionLabel, icon: Banknote, color: "text-white bg-sky-500/15 border border-sky-500/30" },
    { label: "Expected monthly collection", value: summary.expectedMonthlyCollectionLabel, icon: Wallet, color: "text-white bg-indigo-500/15 border border-indigo-500/30" },
    { label: "Received this month", value: totalPaidThisMonthLabel, icon: Banknote, color: "text-white bg-teal-500/15 border border-teal-500/30" },
    { label: "Next payout recipient", value: summary.nextPayoutRecipient, icon: UserCheck, color: "text-white bg-emerald-500/15 border border-emerald-500/30" },
    { label: "Next payout date", value: formatDate(summary.nextPayoutDate), icon: CalendarClock, color: "text-white bg-purple-500/15 border border-purple-500/30" },
  ];

  return (
    <div className="space-y-6">
      {/* Quick actions bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-bold text-white tracking-tight">{kameti.name}</p>
          <p className="text-xs text-muted">
            Expected collection assumes every required contribution is received in full.
          </p>
          {isAdmin && (
            <PaymentMonthSelect
              value={selectedMonth}
              onChange={setSelectedMonth}
              className="mt-3 w-full max-w-sm"
            />
          )}
        </div>
        <div
          className={
            isAdmin
              ? "grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:justify-end"
              : "flex flex-wrap gap-2.5"
          }
        >
          {isAdmin ? (
            <>
              <Link
                to={`${base}/collection`}
                className="btn-primary-clean h-10 w-full min-w-0 whitespace-nowrap px-1.5 text-[11px] sm:h-auto sm:w-auto sm:px-[1.15rem] sm:text-sm"
              >
                <Receipt size={15} className="hidden sm:block" />
                <span>Payment Collection</span>
              </Link>
              <Link
                to={`${base}/members`}
                className="btn-secondary-clean h-10 w-full min-w-0 whitespace-nowrap px-1.5 text-[11px] sm:h-auto sm:w-auto sm:px-4 sm:text-sm"
              >
                Add members
              </Link>
              <Link
                to={`${base}/payouts`}
                className="btn-secondary-clean h-10 w-full min-w-0 whitespace-nowrap px-1.5 text-[11px] sm:h-auto sm:w-auto sm:px-4 sm:text-sm"
              >
                View payouts
              </Link>
            </>
          ) : (
            <>
              <Link to={`${base}/members`} className="btn-secondary-clean">
                View members
              </Link>
              <Link to={`${base}/payouts`} className="btn-secondary-clean">
                View payouts
              </Link>
            </>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/40 p-3.5 text-xs text-sky-200 flex items-center gap-2.5 backdrop-blur-md shadow-xs">
          <User size={15} className="text-white stroke-white shrink-0" />
          <span>
            <strong className="text-white">Member Mode:</strong> You have real-time visibility into all circle contributions, participant turns, and verified balances.
          </span>
        </div>
      )}

      {/* Stat cards grid */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="stat-card-clean group p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{card.label}</span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color} transition-transform duration-200 group-hover:scale-110 shadow-xs`}>
                <card.icon size={16} className="text-white stroke-white" />
              </div>
            </div>
            <p className="mt-4 break-words text-2xl font-bold tracking-tight text-white">
              {card.value}
            </p>
          </article>
        ))}
      </section>

      {/* Collection progress */}
      <section>
        <article className="card-smooth p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
            Collection progress
          </h2>
          <p className="mt-2 text-sm text-slate-200 font-semibold">
            This month: <span className="text-emerald-400 font-bold">{totalPaidThisMonthLabel}</span> of {summary.expectedMonthlyCollectionLabel}
          </p>
          <div
            className="progress-track-clean mt-3"
            role="progressbar"
            aria-label="Monthly payment collection progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={monthlyCollectionProgressPercent}
          >
            <div
              className="progress-fill-clean collection-progress-fill"
              style={{ "--collection-progress": `${monthlyCollectionProgressPercent}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            <span className="font-semibold text-white">{monthlyCollectionProgressPercent}%</span> of expected monthly collection received
          </p>
        </article>
      </section>

      {!isAdmin && (
        <section>
          {paymentRecordsLoading ? (
            <div className="card-smooth p-6 text-center text-sm text-slate-400">
              Loading read-only payment chart...
            </div>
          ) : paymentRecordsError ? (
            <div className="card-smooth border-rose-500/30 p-5 text-sm text-rose-200">
              Payment chart unavailable: {paymentRecordsError}
            </div>
          ) : (
            <PaymentAccountChart records={monthPaymentRecords} />
          )}
        </section>
      )}

      {/* Member payment status */}
      <section className="card-smooth p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
            Member payment status
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            {!isAdmin && (
              <PaymentMonthSelect value={selectedMonth} onChange={setSelectedMonth} />
            )}
            <Link to={`${base}/members`} className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
              {isAdmin ? "Manage members" : "View all members"} <ArrowUpRight size={14} className="text-white stroke-white" />
            </Link>
          </div>
        </div>

        {memberPaymentStatus.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 p-8 text-center bg-white/[0.02]">
            <p className="font-semibold text-white">No members yet</p>
            <p className="mt-1 text-sm text-muted">
              {isAdmin
                ? "Add 10–15 participants, assign payout turns, then activate the Kameti from Settings."
                : "The circle administrator has not added participants yet."}
            </p>
            {isAdmin && (
              <Link to={`${base}/members`} className="btn-primary-clean mt-4">
                Go to members
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-hidden rounded-xl border border-white/10">
              <div className="table-wrap">
                <table className="table-clean">
                  <colgroup>
                    {isAdmin ? (
                      <>
                        <col style={{ width: "34%" }} />
                        <col style={{ width: "13%" }} />
                        <col style={{ width: "29%" }} />
                        <col style={{ width: "24%" }} />
                      </>
                    ) : (
                      <>
                        <col style={{ width: "36%" }} />
                        <col style={{ width: "24%" }} />
                        <col style={{ width: "16%" }} />
                        <col style={{ width: "24%" }} />
                      </>
                    )}
                  </colgroup>
                  <thead>
                    <tr>
                      <th className="text-left">Member</th>
                      {isAdmin ? (
                        <>
                          <th className="text-left">Turn</th>
                          <th className="text-left">This installment</th>
                          <th className="text-left">Installment status</th>
                        </>
                      ) : (
                        <>
                          <th className="text-left">Payment status</th>
                          <th className="text-left">Turn</th>
                          <th className="text-left">Payout month</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {memberPaymentStatus.map((m) => (
                      <tr key={m.id}>
                        <td className="font-semibold text-white">
                          {isAdmin ? (
                            <span className="inline-flex flex-wrap items-center gap-2">
                              {m.fullName}
                              {!paymentRecordsLoading && !paymentRecordsError && (
                                <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                              )}
                            </span>
                          ) : m.fullName}
                        </td>
                        {isAdmin ? (
                          <>
                            <td className="text-muted">{m.payoutTurn || "—"}</td>
                            <td className="font-medium text-slate-200">{m.currentInstallment?.amountDueLabel || "—"}</td>
                            <td>
                              {m.currentInstallment ? <StatusBadge status={m.currentInstallment.status} /> : "—"}
                            </td>
                          </>
                        ) : (
                          <>
                            <td>
                              {paymentRecordsLoading ? (
                                <span className="text-xs text-muted">Loading…</span>
                              ) : paymentRecordsError ? (
                                <span className="text-xs text-rose-300">Unavailable</span>
                              ) : (
                                <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                              )}
                            </td>
                            <td className="text-muted">{m.payoutTurn || "—"}</td>
                            <td className="font-medium text-slate-200">{formatMonthYear(m.payoutDate)}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-2.5 md:hidden">
              {isAdmin ? memberPaymentStatus.map((m) => (
                <div key={m.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 backdrop-blur-md shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{m.fullName}</p>
                      <p className="text-xs text-muted">
                        Turn {m.payoutTurn || "—"}
                      </p>
                      <div className="mt-2">
                        {paymentRecordsLoading ? (
                          <span className="text-xs text-slate-400">Loading month payment…</span>
                        ) : paymentRecordsError ? (
                          <span className="text-xs text-rose-300">Month payment unavailable</span>
                        ) : (
                          <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                        )}
                      </div>
                    </div>
                    {m.currentInstallment ? <StatusBadge status={m.currentInstallment.status} /> : null}
                  </div>
                </div>
              )) : memberPaymentStatus.map((m) => (
                <div key={m.id} className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 backdrop-blur-md shadow-xs">
                  <div className="col-span-2 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Member</p>
                    <p className="mt-0.5 break-words font-semibold text-white">{m.fullName}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Payment status</p>
                    <div className="mt-1">
                      {paymentRecordsLoading ? (
                        <span className="text-xs text-muted">Loading…</span>
                      ) : paymentRecordsError ? (
                        <span className="text-xs text-rose-300">Unavailable</span>
                      ) : (
                        <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Turn</p>
                    <p className="mt-1 text-sm text-slate-200">{m.payoutTurn || "Unassigned"}</p>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Payout month</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-200">{formatMonthYear(m.payoutDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
