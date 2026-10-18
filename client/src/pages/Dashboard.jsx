import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Banknote, CalendarClock, AlertCircle, UserCheck, Wallet, ArrowUpRight, Shield, User } from "lucide-react";
import { fetchDashboard } from "../api.js";
import { formatDate } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";

export default function Dashboard() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const base = isAdmin ? "/admin" : "/member";

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch((err) => push(err.message, "error"))
      .finally(() => setLoading(false));
  }, [push]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-fadeIn select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-ink">Loading dashboard...</p>
          <p className="text-xs text-muted">Retrieving monthly collections & turns</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card-smooth p-10 text-center">
        <p className="font-semibold text-ink">Dashboard unavailable</p>
        <p className="mt-2 text-sm text-muted">
          The API could not load Kameti totals. Start the backend and confirm MongoDB Atlas is connected.
        </p>
      </div>
    );
  }

  const { summary, upcomingDeadlines, memberPaymentStatus, payoutPreview, kameti } = data;
  const cards = [
    { label: "Total members", value: summary.totalMembers, icon: Users, color: "text-emerald-600 bg-emerald-50" },
    { label: "Monthly contribution", value: summary.monthlyContributionLabel, icon: Banknote, color: "text-blue-600 bg-blue-50" },
    { label: "Expected monthly collection", value: summary.expectedMonthlyCollectionLabel, icon: Wallet, color: "text-indigo-600 bg-indigo-50" },
    { label: "Received this cycle", value: summary.totalReceivedThisCycleLabel, icon: Banknote, color: "text-teal-600 bg-teal-50" },
    { label: "Outstanding contributions", value: summary.outstandingLabel, icon: AlertCircle, color: "text-amber-600 bg-amber-50" },
    { label: "Next payout recipient", value: summary.nextPayoutRecipient, icon: UserCheck, color: "text-emerald-700 bg-emerald-50" },
    { label: "Next payout date", value: formatDate(summary.nextPayoutDate), icon: CalendarClock, color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div className="space-y-6">
      {/* Quick actions bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-bold text-ink">{kameti.name}</p>
          <p className="text-xs text-muted">
            Expected collection assumes every required contribution is received in full.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {isAdmin ? (
            <>
              <Link to={`${base}/members`} className="btn-primary-clean">
                Add members
              </Link>
              <Link to={`${base}/contributions`} className="btn-secondary-clean">
                Record contribution
              </Link>
              <Link to={`${base}/payouts`} className="btn-secondary-clean">
                View payouts
              </Link>
            </>
          ) : (
            <>
              <Link to={`${base}/members`} className="btn-secondary-clean">
                View members
              </Link>
              <Link to={`${base}/contributions`} className="btn-secondary-clean">
                View contributions
              </Link>
              <Link to={`${base}/payouts`} className="btn-secondary-clean">
                View payouts
              </Link>
            </>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs text-blue-900 flex items-center gap-2">
          <User size={15} className="text-blue-600 shrink-0" />
          <span>
            <strong>Member Mode:</strong> You have real-time visibility into all circle contributions, participant turns, and verified balances.
          </span>
        </div>
      )}

      {/* Stat cards grid */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="stat-card-clean group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">{card.label}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.color} transition-transform duration-200 group-hover:scale-110`}>
                <card.icon size={16} />
              </div>
            </div>
            <p className="mt-3 break-words text-xl font-bold tracking-tight text-ink">
              {card.value}
            </p>
          </article>
        ))}
      </section>

      {/* Progress + Deadlines */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Progress card */}
        <article className="card-smooth p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Collection progress
          </h2>
          <p className="mt-2 text-sm text-ink font-semibold">
            This month: <span className="text-primary font-bold">{summary.monthlyCollectedLabel}</span> of {summary.monthlyDueLabel}
          </p>
          <div className="progress-track-clean mt-3">
            <div
              className="progress-fill-clean"
              style={{ width: `${summary.monthlyProgressPercent}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            Full cycle received: <span className="font-semibold text-ink">{summary.cycleProgressPercent}%</span> · {summary.totalReceivedThisCycleLabel}
          </p>
        </article>

        {/* Deadlines card */}
        <article className="card-smooth p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Upcoming contribution deadlines
          </h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No outstanding installments.</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {upcomingDeadlines.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{row.memberName}</p>
                    <p className="text-xs text-muted">
                      Installment {row.installmentNumber} · due {formatDate(row.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* Member payment status */}
      <section className="card-smooth p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Member payment status
          </h2>
          <Link to={`${base}/members`} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors">
            {isAdmin ? "Manage members" : "View all members"} <ArrowUpRight size={14} />
          </Link>
        </div>

        {memberPaymentStatus.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-8 text-center bg-gray-50/50">
            <p className="font-semibold text-ink">No members yet</p>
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
            <div className="hidden md:block overflow-hidden rounded-xl border border-line">
              <div className="table-wrap">
                <table className="table-clean">
                  <thead>
                    <tr>
                      <th className="text-left">Member</th>
                      <th className="text-left">No.</th>
                      <th className="text-left">Turn</th>
                      <th className="text-left">This installment</th>
                      <th className="text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberPaymentStatus.map((m) => (
                      <tr key={m.id}>
                        <td className="font-semibold text-ink">{m.fullName}</td>
                        <td className="text-muted">{m.memberNumber}</td>
                        <td className="text-muted">{m.payoutTurn || "—"}</td>
                        <td className="font-medium text-ink">{m.currentInstallment?.amountDueLabel || "—"}</td>
                        <td>
                          {m.currentInstallment ? <StatusBadge status={m.currentInstallment.status} /> : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-2.5 md:hidden">
              {memberPaymentStatus.map((m) => (
                <div key={m.id} className="rounded-xl border border-line bg-white p-3.5 shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">{m.fullName}</p>
                      <p className="text-xs text-muted">
                        Member {m.memberNumber} · Turn {m.payoutTurn || "—"}
                      </p>
                    </div>
                    {m.currentInstallment ? <StatusBadge status={m.currentInstallment.status} /> : null}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Payout schedule preview */}
      <section className="card-smooth p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Payout schedule preview
          </h2>
          <Link to={`${base}/payouts`} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors">
            Open full schedule <ArrowUpRight size={14} />
          </Link>
        </div>

        {payoutPreview.length === 0 ? (
          <p className="text-sm text-muted">Activate the Kameti to generate payout turns.</p>
        ) : (
          <ol className="divide-y divide-gray-100">
            {payoutPreview.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-ink">
                    Turn {p.turnNumber} · {p.memberName}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDate(p.scheduledDate)} · <span className="font-medium text-ink">{p.expectedAmountLabel}</span>
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
