import { useEffect, useMemo, useState } from "react";
import { Pencil, Shield, Trash2, User } from "lucide-react";
import {
  createMember,
  fetchMembers,
  fetchPaymentCollection,
  removeMember,
  updateMember,
} from "../api.js";
import { formatDate, getPayoutDateForTurn } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal, { ConfirmDialog } from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { MorphingSpinner } from "../components/MorphingSpinner.jsx";
import PaymentMonthSelect from "../components/PaymentMonthSelect.jsx";
import { usePaymentMonth } from "../context/PaymentMonthContext.jsx";
import { getPaidMemberIds, getPaymentMonthLabel } from "../utils/paymentMonths.js";

const emptyForm = { fullName: "", phone: "", memberNumber: "", payoutTurn: "" };

export default function Members() {
  const { push } = useToast();
  const { isAdmin } = useAuth();
  const { selectedMonth, setSelectedMonth } = usePaymentMonth();
  const [data, setData] = useState(null);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [paymentRecordsLoading, setPaymentRecordsLoading] = useState(true);
  const [paymentRecordsError, setPaymentRecordsError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [error, setError] = useState("");
  const locked = data?.kametiStatus && data.kametiStatus !== "draft";

  async function load() {
    const result = await fetchMembers();
    setData(result);
  }

  useEffect(() => {
    load()
      .then(() => setError(""))
      .catch((err) => {
        setError(err.message);
        push(err.message, "error");
      });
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
  }, [push]);

  const paidMemberIds = useMemo(
    () => getPaidMemberIds(paymentRecords, selectedMonth),
    [paymentRecords, selectedMonth]
  );

  const members = useMemo(() => {
    const list = data?.members || [];
    const q = search.trim().toLowerCase();
    const matching = q
      ? list.filter(
          (m) =>
            m.fullName.toLowerCase().includes(q) ||
            String(m.memberNumber).includes(q) ||
            m.phone.includes(q)
        )
      : list;
    return matching.slice().sort((a, b) => {
      // Admin (Member No. 1) is unconditionally row 1
      if (Number(a.memberNumber) === 1) return -1;
      if (Number(b.memberNumber) === 1) return 1;

      const aAssigned = a.payoutTurn != null;
      const bAssigned = b.payoutTurn != null;
      if (aAssigned !== bAssigned) return aAssigned ? -1 : 1;
      if (aAssigned && a.payoutTurn !== b.payoutTurn) return a.payoutTurn - b.payoutTurn;
      return a.memberNumber - b.memberNumber;
    });
  }, [data, search]);

  function openCreate() {
    const used = new Set((data?.members || []).map((m) => m.memberNumber));
    let next = 1;
    while (used.has(next) && next <= 15) next += 1;
    setEditing(null);
    setForm({ ...emptyForm, memberNumber: String(next) });
    setOpen(true);
  }

  function openEdit(member) {
    setEditing(member);
    setForm({
      fullName: member.fullName,
      phone: member.phone || "",
      memberNumber: String(member.memberNumber),
      payoutTurn:
        member.memberNumber === 1 ? "1" : member.payoutTurn ? String(member.payoutTurn) : "",
    });
    setOpen(true);
  }

  async function submit(e) {
    e.preventDefault();
    try {
      const payload = {
        fullName: form.fullName,
        phone: form.phone,
        memberNumber: Number(form.memberNumber),
        payoutTurn: form.payoutTurn === "" ? null : Number(form.payoutTurn),
      };
      if (editing) {
        await updateMember(editing.id, payload);
        push("Member updated");
      } else {
        await createMember(payload);
        push("Member added");
      }
      setOpen(false);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  async function confirmDelete() {
    try {
      await removeMember(pendingDelete.id);
      push("Member removed");
      setPendingDelete(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  if (error && !data) {
    return (
      <EmptyState
        title="Members unavailable"
        body="Start the API and connect MongoDB Atlas, then refresh this page."
      />
    );
  }
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 animate-fadeIn select-none">
        <MorphingSpinner size="xl" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-base font-bold text-white tracking-tight">Loading members...</p>
          <p className="text-xs text-muted">Retrieving roster & payout turns</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!isAdmin && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/40 p-3.5 text-xs text-sky-200 flex items-center gap-2.5 backdrop-blur-md shadow-xs">
          <User size={15} className="text-white stroke-white shrink-0" />
          <span>
            <strong className="text-white">Member Directory:</strong> View-only participant list and turn order. Contact circle Admin to register new participants or change details.
          </span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted">
            <span className="font-semibold text-white">{data.members.length}</span> of {data.memberLimit} members
            {locked ? " · membership is locked after activation" : ""} · payment status for {getPaymentMonthLabel(selectedMonth)}
          </p>
        </div>
        <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 sm:w-auto sm:grid-cols-[auto_minmax(12rem,16rem)_auto] sm:items-center">
          <PaymentMonthSelect value={selectedMonth} onChange={setSelectedMonth} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, number, phone"
            className="input-clean w-full min-w-0 px-4 sm:w-64"
          />
          {isAdmin && (
            <button
              onClick={openCreate}
              disabled={locked || data.members.length >= data.memberLimit}
              className="btn-primary-clean w-full whitespace-nowrap px-5 sm:w-auto"
            >
              Add member
            </button>
          )}
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState
          title="No members yet"
          body={
            isAdmin
              ? "Add participants before activating the Kameti. Member numbers must be unique and cannot exceed the configured limit."
              : "No members have been added to this circle yet."
          }
          action={
            isAdmin ? (
              <button onClick={openCreate} className="btn-primary-clean">
                Add first member
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden card-smooth md:block">
            <div className="table-wrap">
              <table className="table-clean">
                <thead>
                  <tr>
                    <th className="text-left">Name</th>
                    <th className="text-left">Phone</th>
                    <th className="text-left">No.</th>
                    <th className="text-left">Turn</th>
                    <th className="text-left">Added</th>
                    <th className="text-left">Payout Date</th>
                    {isAdmin && <th className="text-center !text-center whitespace-nowrap !pr-12 sm:!pr-16 w-36">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id} className="member-row-enter">
                      <td className="font-semibold text-white">
                        <span className="inline-flex items-center gap-2">
                          {m.fullName}
                          {!paymentRecordsLoading && !paymentRecordsError && (
                            <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                          )}
                          {m.memberNumber === 1 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                              <Shield size={11} aria-hidden="true" className="text-white stroke-white" />
                              Admin
                            </span>
                          ) : null}
                        </span>
                      </td>
                      <td className="text-muted">{m.phone || "—"}</td>
                      <td className="font-medium text-slate-200">{m.memberNumber}</td>
                      <td className="text-muted">{m.payoutTurn ? `Turn ${m.payoutTurn}` : "—"}</td>
                      <td className="text-muted">{formatDate(m.dateAdded)}</td>
                      <td className="font-semibold text-emerald-400">
                        {getPayoutDateForTurn(m.payoutTurn) || "—"}
                      </td>
                      {isAdmin && (
                        <td className="text-center !text-center whitespace-nowrap !pr-12 sm:!pr-16">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(m)}
                              title="Edit member"
                              aria-label={`Edit ${m.fullName}`}
                              className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/[0.04] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/40 text-slate-300 hover:text-white transition-all duration-200 hover:shadow-[0_0_14px_rgba(16,185,129,0.3)] active:scale-95"
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </button>
                            {!locked ? (
                              <button
                                type="button"
                                onClick={() => setPendingDelete(m)}
                                title="Remove member"
                                aria-label={`Remove ${m.fullName}`}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-300 hover:text-white transition-all duration-200 hover:shadow-[0_0_14px_rgba(244,63,94,0.3)] active:scale-95"
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </button>
                            ) : null}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="grid gap-3 md:hidden">
            {members.map((m, index) => (
              <article
                key={m.id}
                className="card-smooth member-card-enter p-4"
                style={{ "--member-card-index": index }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-white">{m.fullName}</p>
                    <div className="mt-1">
                      {paymentRecordsLoading ? (
                        <span className="text-xs text-slate-400">Loading month payment…</span>
                      ) : paymentRecordsError ? (
                        <span className="text-xs text-rose-300">Month payment unavailable</span>
                      ) : (
                        <StatusBadge status={paidMemberIds.has(String(m.id)) ? "paid" : "pending"} />
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      <span>Member {m.memberNumber}</span>
                      <span aria-hidden="true">·</span>
                      {m.payoutTurn ? (
                        <>
                          <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 font-semibold text-emerald-300">
                            Turn {m.payoutTurn}
                          </span>
                          {getPayoutDateForTurn(m.payoutTurn) && (
                            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-400">
                              {getPayoutDateForTurn(m.payoutTurn)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span>Unassigned</span>
                      )}
                      {m.memberNumber === 1 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-semibold text-slate-300 border border-white/10">
                          <Shield size={11} aria-hidden="true" className="text-white stroke-white" />
                          Admin
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 break-all text-xs text-muted">{m.phone || "No phone"}</p>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={m.status} />
                  </div>
                </div>
                {isAdmin && (
                  <div className="mt-3 flex items-center justify-end gap-2 pt-2.5 pr-1.5 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      title="Edit member"
                      aria-label={`Edit ${m.fullName}`}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/[0.04] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/40 text-slate-300 hover:text-white transition-all duration-200 hover:shadow-[0_0_14px_rgba(16,185,129,0.3)] active:scale-95"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    {!locked ? (
                      <button
                        type="button"
                        onClick={() => setPendingDelete(m)}
                        title="Remove member"
                        aria-label={`Remove ${m.fullName}`}
                        className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-300 hover:text-white transition-all duration-200 hover:shadow-[0_0_14px_rgba(244,63,94,0.3)] active:scale-95"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      <Modal open={open} title={editing ? "Edit member" : "Add new member"} onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-white">
              Full name <span className="text-rose-400">*</span>
            </label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Muhammad Ali"
              className="mt-1.5 input-clean"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white">
              Phone number <span className="text-xs font-normal text-muted">(optional)</span>
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="03XXXXXXXXX"
              className="mt-1.5 input-clean"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-white">
                Member number <span className="text-rose-400">*</span>
              </label>
              <input
                required
                type="number"
                min="1"
                max="15"
                value={form.memberNumber}
                onChange={(e) => setForm({ ...form, memberNumber: e.target.value })}
                className="mt-1.5 input-clean"
              />
              <p className="mt-1 text-[11px] text-muted">Unique number (1 to {data?.memberLimit || 15})</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-white">
                Payout turn <span className="text-xs font-normal text-muted">(optional)</span>
              </label>
              <input
                type="number"
                min="1"
                max="15"
                value={form.payoutTurn}
                onChange={(e) => setForm({ ...form, payoutTurn: e.target.value })}
                className="mt-1.5 input-clean disabled:bg-white/[0.04] disabled:text-muted disabled:cursor-not-allowed"
                disabled={locked || editing?.memberNumber === 1}
                placeholder={locked ? "Locked" : "Turn 1-15"}
              />
              <p className="mt-1 text-[11px] text-muted">
                {locked
                  ? "Locked after activation"
                  : editing?.memberNumber === 1
                    ? "Turn 1 is reserved for member No. 1"
                    : "Can also use random draw"}
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-3 sm:flex-row sm:justify-end border-t border-white/10">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-secondary-clean w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary-clean w-full sm:w-auto"
            >
              {editing ? "Save changes" : "Add member"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Remove member?"
        message={
          pendingDelete
            ? `${pendingDelete.fullName} will be removed. This is only allowed before the Kameti starts.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
