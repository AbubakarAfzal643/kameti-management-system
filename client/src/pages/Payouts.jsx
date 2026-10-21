import { useEffect, useState } from "react";
import { User } from "lucide-react";
import {
  clearPayoutOrder,
  completePayout,
  correctPayout,
  fetchMembers,
  fetchPayouts,
  randomDraw,
} from "../api.js";
import { formatDate, todayISO } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal, { ConfirmDialog } from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Payouts() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ actualPayoutDate: todayISO(), transactionRef: "", notes: "" });
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const [payouts, memberData] = await Promise.all([fetchPayouts(), fetchMembers()]);
    setData(payouts);
    setMembers(memberData.members);
  }

  useEffect(() => {
    load()
      .then(() => setError(""))
      .catch((err) => {
        setError(err.message);
        push(err.message, "error");
      });
  }, [push]);

  async function runDraw(confirmRedraw = false) {
    try {
      await randomDraw(confirmRedraw);
      push("Member No. 1 is set to Turn 1; the remaining order was randomized");
      setConfirm(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  async function clearOrder() {
    try {
      await clearPayoutOrder();
      push("Other payout turns cleared; member No. 1 remains at Turn 1");
      setConfirm(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  async function markComplete() {
    try {
      await completePayout(selected.id, form);
      push("Payout marked completed in the register");
      setSelected(null);
      setConfirm(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  if (error && !data) {
    return (
      <EmptyState
        title="Payouts unavailable"
        body="Start the API and connect MongoDB Atlas, then refresh this page."
      />
    );
  }
  if (!data) return <p className="text-sm text-muted">Loading payout schedule…</p>;
  const draft = data.kametiStatus === "draft";

  return (
    <div className="space-y-5">
      {!isAdmin && (
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs text-blue-900 flex items-center gap-2">
          <User size={15} className="text-blue-600 shrink-0" />
          <span>
            <strong>Payout Schedule (Read-Only):</strong> Payout turns and scheduled disbursement dates. Contact circle Admin for turn inquiries.
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">
        Expected gross payout is monthly contribution × number of eligible members. Completing a payout only updates
        this register; it does not send a bank transfer.
      </div>

      {isAdmin && draft ? (
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setConfirm({ type: "draw" })}
            className="btn-primary-clean"
          >
            {data.randomDrawCompleted ? "Draw already saved" : "Generate randomized draw"}
          </button>
          <button
            onClick={() => setConfirm({ type: "clear" })}
            className="btn-secondary-clean"
          >
            Clear payout order
          </button>
        </div>
      ) : null}

      {data.payouts.length === 0 ? (
        <EmptyState
          title="No payouts scheduled"
          body={
            draft
              ? "Assign payout turns on the Members page, or run a randomized draw, then activate the Kameti in Settings."
              : "Generate schedules from Settings if members already have payout turns."
          }
        />
      ) : (
        <ol className="space-y-3.5">
          {data.payouts.map((p) => (
            <li key={p.id} className="card-smooth p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted uppercase tracking-wider">Turn {p.turnNumber}</p>
                  <p className="text-lg font-bold text-ink mt-0.5">{p.memberName}</p>
                  <p className="text-sm text-muted mt-0.5">
                    Scheduled {formatDate(p.scheduledDate)} · <span className="font-semibold text-ink">{p.expectedAmountLabel}</span>
                  </p>
                  {p.status === "completed" ? (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      Recorded {formatDate(p.actualPayoutDate)}
                      {p.transactionRef ? ` · ${p.transactionRef}` : ""}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={p.status} />
                  {isAdmin && (
                    p.status === "scheduled" ? (
                      <button
                        onClick={() => {
                          setSelected(p);
                          setForm({ actualPayoutDate: todayISO(), transactionRef: "", notes: "" });
                        }}
                        className="btn-primary-clean py-1.5 px-3 text-xs"
                      >
                        Mark completed
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          correctPayout(p.id, { status: "scheduled" })
                            .then(() => {
                              push("Payout returned to scheduled");
                              return load();
                            })
                            .catch((err) => push(err.message, "error"))
                        }
                        className="text-xs font-semibold text-muted hover:text-ink transition-colors px-2 py-1"
                      >
                        Undo
                      </button>
                    )
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {draft && members.length > 0 ? (
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="font-semibold">Current turn assignments</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {members
              .slice()
              .sort((a, b) => (a.payoutTurn || 99) - (b.payoutTurn || 99))
              .map((m) => (
                <li key={m.id} className="rounded-xl bg-canvas px-3 py-2 text-sm">
                  {m.payoutTurn ? `Turn ${m.payoutTurn}` : "Unassigned"} · {m.fullName}
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      <Modal open={Boolean(selected)} title="Record payout" onClose={() => setSelected(null)}>
        {selected ? (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setConfirm({ type: "complete" });
            }}
          >
            <p className="text-sm text-muted">
              {selected.memberName} receives {selected.expectedAmountLabel}. This is a bookkeeping record only.
            </p>
            <label className="block text-sm">
              Actual payout date
              <input
                type="date"
                value={form.actualPayoutDate}
                onChange={(e) => setForm({ ...form, actualPayoutDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Transaction reference
              <input
                value={form.transactionRef}
                onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Notes
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-line px-4 py-2">
                Cancel
              </button>
              <button className="rounded-xl bg-primary px-4 py-2 text-white">Continue</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={
          confirm?.type === "draw"
            ? data.randomDrawCompleted
              ? "Replace saved draw?"
              : "Run randomized draw?"
            : confirm?.type === "clear"
              ? "Clear payout turns?"
              : "Mark payout completed?"
        }
        message={
          confirm?.type === "draw"
            ? "Member No. 1 stays at Turn 1; the server randomizes and saves the remaining members. A completed draw is not rerun silently."
            : confirm?.type === "clear"
              ? "Other turns will be cleared so you can assign them again while the Kameti is still in draft. Member No. 1 stays at Turn 1."
              : "This does not move money. It only records that the organizer marked this payout as handed over."
        }
        confirmLabel="Confirm"
        tone="primary"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.type === "draw") runDraw(Boolean(data.randomDrawCompleted));
          else if (confirm?.type === "clear") clearOrder();
          else markComplete();
        }}
      />
    </div>
  );
}
