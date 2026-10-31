import { useEffect, useState } from "react";
import { exportHistoryUrl, fetchHistory } from "../api.js";
import { formatDate } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";
import { Download } from "lucide-react";

export default function History() {
  const { push } = useToast();
  const [rows, setRows] = useState([]);
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function load(next = {}) {
    const data = await fetchHistory({ type: next.type ?? type, search: next.search ?? search });
    setRows(data.history);
  }

  useEffect(() => {
    load()
      .then(() => {
        setError("");
        setLoaded(true);
      })
      .catch((err) => {
        setError(err.message);
        setLoaded(true);
        push(err.message, "error");
      });
  }, [type, push]);

  if (!loaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-fadeIn select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-white tracking-tight">Loading audit history...</p>
          <p className="text-xs text-muted">Retrieving historical records & logs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="input-clean sm:w-44"
        >
          <option value="">All types</option>
          <option value="contribution">Contributions</option>
          <option value="payout">Payouts</option>
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") load().catch((err) => push(err.message, "error"));
          }}
          placeholder="Search member, reference, or turn"
          className="input-clean flex-1"
        />
        <a
          href={exportHistoryUrl()}
          className="btn-primary-clean"
        >
          <Download size={15} className="text-white stroke-white" />
          <span>Export CSV</span>
        </a>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No recorded transactions"
          body="History only includes contributions that have money received and payouts marked completed."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden card-smooth md:block">
            <div className="table-wrap">
              <table className="table-clean">
                <thead>
                  <tr>
                    <th className="text-left">Date</th>
                    <th className="text-left">Member</th>
                    <th className="text-left">Type</th>
                    <th className="text-left">Amount</th>
                    <th className="text-left">Related</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={`${row.type}-${row.related}-${index}`}>
                      <td className="text-muted">{formatDate(row.date)}</td>
                      <td className="font-semibold text-white">{row.memberName}</td>
                      <td className="capitalize font-medium text-slate-200">{row.type}</td>
                      <td className="font-semibold text-emerald-400">{row.amountLabel}</td>
                      <td className="text-muted">{row.related}</td>
                      <td>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="text-muted">{row.transactionRef || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid gap-3 md:hidden">
            {rows.map((row, index) => (
              <article key={`${row.type}-${index}`} className="card-smooth p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{row.memberName}</p>
                    <p className="text-xs capitalize text-muted">
                      {row.type} · {row.related}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <p className="mt-2 text-sm text-slate-200">
                  <span className="font-semibold text-emerald-400">{row.amountLabel}</span> · {formatDate(row.date)}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
