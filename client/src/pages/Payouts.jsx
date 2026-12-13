import { useEffect, useRef, useState } from "react";
import { Printer, User } from "lucide-react";
import {
  clearPayoutOrder,
  completePayout,
  correctPayout,
  fetchMembers,
  fetchPayouts,
} from "../api.js";
import { formatDate, getPayoutDateForTurn, todayISO } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal, { ConfirmDialog } from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";
import PayoutReceipt, { downloadReceiptPng } from "../components/PayoutReceipt.jsx";
import KametiUpdateNotice from "../components/KametiUpdateNotice.jsx";

export default function Payouts() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [receiptPayout, setReceiptPayout] = useState(null);
  const receiptRef = useRef(null);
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

  async function clearOrder() {
    try {
      await clearPayoutOrder();
      push("Payout turns cleared; the admin remains assigned to Turn 1");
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

  async function saveReceipt() {
    try {
      const payout = receiptPayout;
      const safeName = (payout?.memberName || "member")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase() || "member";
      await downloadReceiptPng(
        receiptRef.current,
        `payout-receipt-turn-${payout.turnNumber}-${safeName}.png`
      );
      setReceiptPayout(null);
      push(`The receipt for ${payout.memberName} has been printed.`, "success", {
        position: "center",
        duration: 4000,
        exitDuration: 450,
      });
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
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-fadeIn select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-white tracking-tight">Loading payout schedule...</p>
          <p className="text-xs text-muted">Retrieving turn order & distribution records</p>
        </div>
      </div>
    );
  }

  const draft = data.kametiStatus === "draft";

  return (
    <div className="space-y-5">
      <KametiUpdateNotice message={data.cycleUpdateNote} />

      {!isAdmin && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/40 p-3.5 text-xs text-sky-200 flex items-center gap-2.5 backdrop-blur-md shadow-xs">
          <User size={15} className="text-white stroke-white shrink-0" />
          <span>
            <strong className="text-white">Payout Schedule (Read-Only):</strong> Payout turns and scheduled disbursement dates. Contact circle Admin for turn inquiries.
          </span>
        </div>
      )}

      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="card-smooth min-w-0 flex-1 p-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
          Expected gross payout is monthly contribution × number of eligible members. Completing a payout only updates
          this register; it does not send a bank transfer.
        </div>
        {isAdmin && draft ? (
          <button
            onClick={() => setConfirm({ type: "clear" })}
            className="btn-secondary-clean shrink-0 whitespace-nowrap px-3 py-2 text-xs sm:px-4 sm:text-sm"
          >
            Clear payout order
          </button>
        ) : null}
      </div>

      {data.payouts.length === 0 ? (
        <EmptyState
          title="No payouts scheduled"
          body={
            draft
              ? "Manually assign payout turns on the Members page, then activate the Kameti in Settings."
              : "Generate schedules from Settings if members already have payout turns."
          }
        />
      ) : (
        <ol className="space-y-3.5">
          {data.payouts.map((p) => (
            <li key={p.id} className="card-smooth p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Turn {p.turnNumber}
                  </p>
                  <p className="text-lg font-bold text-white mt-1 tracking-tight">{p.memberName}</p>
                  <p className="text-sm text-muted mt-0.5">
                    Scheduled {formatDate(p.scheduledDate)} · <span className="font-semibold text-slate-200">{p.expectedAmountLabel}</span>
                  </p>
                  {p.status === "completed" ? (
                    <p className="mt-1 text-xs font-medium text-emerald-400">
                      Recorded {formatDate(p.actualPayoutDate)}
                      {p.transactionRef ? ` · ${p.transactionRef}` : ""}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={p.status} />
                  {p.status === "completed" && (
                    <button
                      onClick={() => setReceiptPayout(p)}
                      className="btn-primary-clean py-1.5 px-3.5 text-xs"
                    >
                      View Receipt
                    </button>
                  )}
                  {isAdmin && (
                    p.status === "scheduled" ? (
                      <button
                        onClick={() => {
                          setSelected(p);
                          setForm({ actualPayoutDate: todayISO(), transactionRef: "", notes: "" });
                        }}
                        className="btn-primary-clean py-1.5 px-3.5 text-xs"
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
                        className="text-xs font-semibold text-slate-400 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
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
        <section className="card-smooth p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3.5">
            <h2 className="font-semibold text-white tracking-tight">Current turn assignments</h2>
            <span className="text-xs text-muted">Payout scheduled on the 10th of every month</span>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {members
              .slice()
              .sort((a, b) => {
                if (Number(a.memberNumber) === 1) return -1;
                if (Number(b.memberNumber) === 1) return 1;
                return (a.payoutTurn || 99) - (b.payoutTurn || 99);
              })
              .map((m) => {
                const payoutDate = getPayoutDateForTurn(m.payoutTurn);
                return (
                  <li key={m.id} className="rounded-xl bg-white/[0.04] border border-white/5 px-3.5 py-2.5 text-sm text-slate-200 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      {m.fullName}
                      {Number(m.memberNumber) === 1 && (
                        <span className="rounded-full bg-emerald-500/20 border border-emerald-500/35 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Admin
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      {m.payoutTurn ? (
                        <>
                          <span className="font-semibold text-emerald-300">
                            Turn {m.payoutTurn}
                          </span>
                          {payoutDate && (
                            <span className="rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 font-mono text-emerald-400 font-semibold">
                              {payoutDate}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-muted">Unassigned</span>
                      )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ) : null}

      <Modal open={Boolean(selected)} title="Record payout" onClose={() => setSelected(null)}>
        {selected ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setConfirm({ type: "complete" });
            }}
          >
            <p className="text-sm text-muted">
              <span className="font-semibold text-white">{selected.memberName}</span> receives {selected.expectedAmountLabel}. This is a bookkeeping record only.
            </p>
            <div>
              <label className="block text-sm font-semibold text-white mb-1.5">
                Actual payout date <span className="text-rose-400">*</span>
              </label>
              <input
                type="date"
                required
                value={form.actualPayoutDate}
                onChange={(e) => setForm({ ...form, actualPayoutDate: e.target.value })}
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
                placeholder="e.g. Bank slip, Cheque No., Cash acknowledgment"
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

      <Modal
        open={Boolean(receiptPayout)}
        title="Payout receipt"
        onClose={() => setReceiptPayout(null)}
        dialogClassName="overflow-hidden"
      >
        {receiptPayout && (
          <>
            <div className="flex justify-center overflow-hidden rounded-lg bg-white">
              <PayoutReceipt
                ref={receiptRef}
                payout={receiptPayout}
                kametiName={data.kametiName}
                className="max-h-[calc(92vh-15rem)] w-auto max-w-full"
              />
            </div>
            <div className="mt-4 flex justify-end border-t border-white/10 pt-4">
              <button onClick={saveReceipt} className="btn-primary-clean">
                <Printer size={15} />
                <span>Print Receipt</span>
              </button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.type === "clear" ? "Clear payout turns?" : "Mark payout completed?"}
        message={
          confirm?.type === "clear"
            ? "Payout turns will be cleared so you can assign them again while the Kameti is still in draft. The admin remains assigned to Turn 1."
            : "This does not move money. It only records that the organizer marked this payout as handed over."
        }
        confirmLabel="Confirm"
        tone="primary"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.type === "clear") clearOrder();
          else markComplete();
        }}
      />
    </div>
  );
}
