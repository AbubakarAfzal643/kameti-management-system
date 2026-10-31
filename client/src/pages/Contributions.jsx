import { useEffect, useMemo, useState } from "react";
import { User } from "lucide-react";
import { correctContribution, fetchContributions, fetchMembers, payContribution } from "../api.js";
import { formatDate, todayISO } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal, { ConfirmDialog } from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Contributions() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [members, setMembers] = useState([]);
  const [filters, setFilters] = useState({ memberId: "", installmentNumber: "", status: "", search: "" });
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("pay");
  const [form, setForm] = useState({ amountRupees: "", paymentDate: todayISO(), transactionRef: "", notes: "" });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");

  async function load(nextFilters = filters) {
    const params = {};
    if (nextFilters.memberId) params.memberId = nextFilters.memberId;
    if (nextFilters.installmentNumber) params.installmentNumber = nextFilters.installmentNumber;
    if (nextFilters.status) params.status = nextFilters.status;
    if (nextFilters.search) params.search = nextFilters.search;
    const [contrib, memberData] = await Promise.all([fetchContributions(params), fetchMembers()]);
    setRows(contrib.contributions);
    setMembers(memberData.members);
  }

  useEffect(() => {
    load()
      .then(() => setError(""))
      .catch((err) => {
        setError(err.message);
        push(err.message, "error");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.memberId, filters.installmentNumber, filters.status, push]);

  const installments = useMemo(
    () => [...new Set(rows.map((r) => r.installmentNumber))].sort((a, b) => a - b),
    [rows]
  );

  function openPay(row) {
    const remaining = Math.trunc(row.outstandingPaisa / 100);
    setSelected(row);
    setMode("pay");
    setForm({
      amountRupees: String(remaining),
      paymentDate: todayISO(),
      transactionRef: row.transactionRef || "",
      notes: row.notes || "",
    });
  }

  function openCorrect(row) {
    setSelected(row);
    setMode("correct");
    setForm({
      amountRupees: String(Math.trunc(row.amountPaidPaisa / 100)),
      paymentDate: row.paymentDate || todayISO(),
      transactionRef: row.transactionRef || "",
      notes: row.notes || "",
    });
  }

  async function applyChange() {
    try {
      const payload = { ...form, amountRupees: Number(form.amountRupees) };
      if (mode === "pay") {
        await payContribution(selected.id, payload);
        push("Contribution recorded");
      } else {
        await correctContribution(selected.id, payload);
        push("Contribution corrected");
      }
      setConfirmOpen(false);
      setSelected(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  return (
    <div className="space-y-5">
      {!isAdmin && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/40 p-3.5 text-xs text-sky-200 flex items-center gap-2.5 backdrop-blur-md shadow-xs">
          <User size={15} className="text-white stroke-white shrink-0" />
          <span>
            <strong className="text-white">Contribution Register (Read-Only):</strong> Verified records of member installments and payment receipts. Contact circle Admin to record or correct a payment.
          </span>
        </div>
      )}

      {/* Filter Toolbar (Glass Card) */}
      <div className="grid gap-2.5 card-smooth p-4 sm:grid-cols-2 lg:grid-cols-5">
        <select
          value={filters.memberId}
          onChange={(e) => setFilters({ ...filters, memberId: e.target.value })}
          className="input-clean"
        >
          <option value="">All members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.fullName}
            </option>
          ))}
        </select>
        <select
          value={filters.installmentNumber}
          onChange={(e) => setFilters({ ...filters, installmentNumber: e.target.value })}
          className="input-clean"
        >
          <option value="">All months</option>
          {installments.map((n) => (
            <option key={n} value={n}>
              Installment {n}
            </option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="input-clean"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
          <option value="partially_paid">Partially paid</option>
        </select>
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search name or reference"
          className="input-clean"
        />
        <button
          onClick={() => load().catch((err) => push(err.message, "error"))}
          className="btn-secondary-clean w-full"
        >
          Apply search
        </button>
      </div>

      {error && rows.length === 0 ? (
        <EmptyState
          title="Contributions unavailable"
          body="Start the API and connect MongoDB Atlas, then refresh this page."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No contribution schedule yet"
          body="Activate the Kameti in Settings to generate monthly installments for every member. Payments are never marked received until you record them."
        />
      ) : (
        <>
          <div className="hidden overflow-hidden card-smooth lg:block">
            <div className="table-wrap">
              <table className="table-clean">
                <thead>
                  <tr>
                    <th className="text-left">Member</th>
                    <th className="text-left">Month</th>
                    <th className="text-left">Due</th>
                    <th className="text-left">Paid</th>
                    <th className="text-left">Due date</th>
                    <th className="text-left">Status</th>
                    <th className="text-left">Paid on</th>
                    {isAdmin && <th className="text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="font-semibold text-white">{row.memberName}</td>
                      <td className="text-muted">Month {row.installmentNumber}</td>
                      <td className="font-medium text-slate-200">{row.amountDueLabel}</td>
                      <td className="font-medium text-emerald-400">{row.amountPaidLabel}</td>
                      <td className="text-muted">{formatDate(row.dueDate)}</td>
                      <td>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="text-muted">{formatDate(row.paymentDate)}</td>
                      {isAdmin && (
                        <td className="text-right">
                          {row.status !== "paid" ? (
                            <button
                              onClick={() => openPay(row)}
                              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                            >
                              Record
                            </button>
                          ) : null}
                          {row.amountPaidPaisa > 0 ? (
                            <button
                              onClick={() => openCorrect(row)}
                              className="ml-3 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                            >
                              Correct
                            </button>
                          ) : null}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid gap-3 lg:hidden">
            {rows.map((row) => (
              <article key={row.id} className="card-smooth p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{row.memberName}</p>
                    <p className="text-xs text-muted">
                      Installment {row.installmentNumber} · due {formatDate(row.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <p className="mt-3 text-sm text-slate-200">
                  <span className="font-semibold text-emerald-400">{row.amountPaidLabel}</span> of {row.amountDueLabel}
                </p>
                {isAdmin && (
                  <div className="mt-3 flex gap-3 pt-2 border-t border-white/10">
                    {row.status !== "paid" ? (
                      <button onClick={() => openPay(row)} className="text-sm text-emerald-400 font-medium hover:text-emerald-300 transition-colors">
                        Record payment
                      </button>
                    ) : null}
                    {row.amountPaidPaisa > 0 ? (
                      <button onClick={() => openCorrect(row)} className="text-sm text-slate-400 font-medium hover:text-white transition-colors">
                        Correct payment
                      </button>
                    ) : null}
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      <Modal
        open={Boolean(selected)}
        title={mode === "pay" ? "Record contribution" : "Correct contribution"}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmOpen(true);
            }}
          >
            <p className="text-sm text-muted">
              <span className="font-semibold text-white">{selected.memberName}</span> · installment {selected.installmentNumber} · due {selected.amountDueLabel}
            </p>
            <div>
              <label className="block text-sm font-semibold text-white mb-1.5">
                Amount received (PKR) <span className="text-rose-400">*</span>
              </label>
              <input
                required
                type="number"
                min="0"
                value={form.amountRupees}
                onChange={(e) => setForm({ ...form, amountRupees: e.target.value })}
                className="input-clean"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-white mb-1.5">
                Payment date
              </label>
              <input
                type="date"
                value={form.paymentDate}
                onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
                className="input-clean"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-white mb-1.5">
                Transaction reference
              </label>
              <input
                value={form.transactionRef}
                onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                placeholder="e.g. Bank Transfer ID, EasyPaisa, Cash"
                className="input-clean"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-white mb-1.5">
                Notes
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="input-clean"
                rows={2}
                placeholder="Optional bookkeeping notes"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setSelected(null)} className="btn-secondary-clean">
                Cancel
              </button>
              <button className="btn-primary-clean">Continue</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title={mode === "pay" ? "Confirm payment?" : "Confirm correction?"}
        message="This updates the Kameti register only. It does not transfer money through a bank or payment app."
        confirmLabel="Save record"
        tone="primary"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={applyChange}
      />
    </div>
  );
}
