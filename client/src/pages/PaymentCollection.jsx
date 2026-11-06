import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  Trash2,
  Sparkles,
  Search,
  TrendingUp,
  Clock,
  User,
  ArrowRight,
  ShieldCheck,
  Check,
  Receipt,
  Wallet,
  Coins,
} from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { ConfirmDialog } from "../components/Modal.jsx";
import CustomDropdown from "../components/CustomDropdown.jsx";
import PaymentAccountChart from "../components/PaymentAccountChart.jsx";
import PaymentMonthSelect from "../components/PaymentMonthSelect.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { usePaymentMonth } from "../context/PaymentMonthContext.jsx";
import {
  createPaymentCollectionRecord,
  deletePaymentCollectionRecord,
  fetchMembers,
  fetchPaymentCollection,
  importPaymentCollectionRecords,
} from "../api.js";
import {
  PAYMENT_ACCOUNT_HOLDER,
  PAYMENT_ACCOUNTS,
  PAYMENT_COLLECTION_STORAGE_KEY,
  PAYMENT_AMOUNTS,
} from "../utils/paymentCollection.js";
import { getPaidMemberIds, getPaymentMonthLabel } from "../utils/paymentMonths.js";

export default function PaymentCollection() {
  const { push } = useToast();
  const { selectedMonth, setSelectedMonth } = usePaymentMonth();

  // Circle members state from API
  const [members, setMembers] = useState([]);
  const [records, setRecords] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [collectionLoading, setCollectionLoading] = useState(true);

  // Fetch circle members on mount
  useEffect(() => {
    fetchMembers()
      .then((res) => {
        if (res?.members && Array.isArray(res.members)) {
          setMembers(res.members);
        }
      })
      .catch((err) => {
        setErrorMsg(`Could not load registered members: ${err.message}`);
        push(err.message, "error");
      });
  }, [push]);

  useEffect(() => {
    async function loadCollection() {
      let legacyRecords = [];
      let legacyRecordsValid = true;
      try {
        const savedRecords = localStorage.getItem(PAYMENT_COLLECTION_STORAGE_KEY);
        if (savedRecords) {
          legacyRecords = JSON.parse(savedRecords);
          if (!Array.isArray(legacyRecords)) {
            throw new Error("Saved payment records are not a list.");
          }
        }
      } catch (err) {
        legacyRecordsValid = false;
        setErrorMsg(`Could not read saved payment records: ${err.message}`);
      }

      if (legacyRecordsValid && legacyRecords.length > 0) {
        try {
          await importPaymentCollectionRecords(legacyRecords);
          localStorage.removeItem(PAYMENT_COLLECTION_STORAGE_KEY);
        } catch (err) {
          setErrorMsg(`Could not sync previously saved payments: ${err.message}`);
          push(err.message, "error");
        }
      } else if (legacyRecordsValid) {
        localStorage.removeItem(PAYMENT_COLLECTION_STORAGE_KEY);
      }

      try {
        const response = await fetchPaymentCollection();
        if (!Array.isArray(response.records)) {
          throw new Error("The shared payment service returned an invalid record list.");
        }
        setRecords(response.records);
      } catch (err) {
        setErrorMsg(`Could not load shared payment records: ${err.message}`);
        push(err.message, "error");
      } finally {
        setCollectionLoading(false);
      }
    }

    loadCollection();
  }, [push]);

  // Form states
  const [name, setName] = useState("");
  const [method, setMethod] = useState("NayaPay");
  const [amount, setAmount] = useState(String(PAYMENT_AMOUNTS[2]));
  const [reference, setReference] = useState("");
  const [successBanner, setSuccessBanner] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Delete states
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const paidMemberIds = useMemo(() => getPaidMemberIds(records, selectedMonth), [records, selectedMonth]);
  const memberOptions = useMemo(
    () =>
      members
        .filter((member) => !paidMemberIds.has(String(member.id)))
        .map((member) => ({
          value: String(member.id),
          label: member.fullName,
          subtitle: member.memberNumber
            ? `Member #${member.memberNumber}${member.payoutTurn ? ` · Turn ${member.payoutTurn}` : ""}`
            : undefined,
          icon: User,
        })),
    [members, paidMemberIds]
  );
  const monthRecords = useMemo(
    () => records.filter((record) => record.month === selectedMonth),
    [records, selectedMonth]
  );
  const displayRecords = useMemo(
    () => records.filter((record) => record.month === selectedMonth || !record.month),
    [records, selectedMonth]
  );

  useEffect(() => {
    setName("");
  }, [selectedMonth]);

  const stats = useMemo(() => {
    const total = monthRecords.reduce((acc, r) => acc + Number(r.amount || 0), 0);
    const count = monthRecords.length;

    return { total, count };
  }, [monthRecords]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return displayRecords;
    return displayRecords.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q) ||
        String(r.amount).includes(q)
    );
  }, [displayRecords, search]);

  // Handle Form Submission
  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    const selectedMember = members.find((member) => String(member.id) === name);
    if (!selectedMember) {
      setErrorMsg("Please select the person who paid the Kameti from the dropdown.");
      push("Please select a registered member.", "error");
      return;
    }

    const numAmount = Number(amount);
    if (!PAYMENT_AMOUNTS.includes(numAmount)) {
      setErrorMsg("Please choose one of the available payment amounts.");
      push("Please choose one of the available payment amounts.", "error");
      return;
    }

    if (!method) {
      setErrorMsg("Please choose one of the four payment accounts.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { record: newRecord } = await createPaymentCollectionRecord({
        memberId: String(selectedMember.id),
        month: selectedMonth,
        name: selectedMember.fullName,
        method,
        amount: numAmount,
        reference: reference.trim(),
      });
      setRecords((prev) => [newRecord, ...prev]);
      setSuccessBanner({
        name: selectedMember.fullName,
        amount: numAmount,
        method,
      });

      // Clear form
      setName("");
      setAmount(String(PAYMENT_AMOUNTS[2]));
      setReference("");
      setIsSubmitting(false);

      push(`Payment of Rs. ${numAmount.toLocaleString()} recorded for ${selectedMember.fullName}`, "success");

      setTimeout(() => {
        setSuccessBanner(null);
      }, 4500);
    } catch (err) {
      setErrorMsg(`Payment could not be saved: ${err.message}`);
      push(err.message, "error");
      setIsSubmitting(false);
    }
  }

  // Delete Record
  async function confirmDelete() {
    if (!deletingId) return;
    try {
      await deletePaymentCollectionRecord(deletingId);
      setRecords((prev) => prev.filter((r) => r.id !== deletingId));
      push("Payment record removed", "info");
      setDeletingId(null);
    } catch (err) {
      push(err.message, "error");
    }
  }

  return (
    <div className="relative min-h-screen space-y-6 pb-12 sm:space-y-8 sm:pb-16">
      {/* ── Futuristic Ambient Gradient Orbs in Background ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full blur-[110px] opacity-25"
          style={{ background: "radial-gradient(circle, #06B6D4 0%, rgba(6, 182, 212, 0) 70%)" }}
        />
        <motion.div
          animate={{
            x: [0, -35, 25, 0],
            y: [0, 40, -30, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 -right-24 w-[450px] h-[450px] rounded-full blur-[120px] opacity-20"
          style={{ background: "radial-gradient(circle, #8B5CF6 0%, rgba(139, 92, 246, 0) 70%)" }}
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.28, 0.15],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-32 left-1/3 w-[550px] h-[550px] rounded-full blur-[130px] opacity-20"
          style={{ background: "radial-gradient(circle, #10B981 0%, rgba(16, 185, 129, 0) 70%)" }}
        />
      </div>

      <div className="relative z-10 space-y-6 sm:space-y-8">
        {/* ── Top Header with Animated Active Pill ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5"
        >
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-500 to-indigo-600 text-white shadow-xl shadow-cyan-500/25 border border-cyan-300/40">
                <Receipt size={22} strokeWidth={2.2} className="text-white stroke-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  <span>Kameti Collection</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Payment Management Dashboard
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PaymentMonthSelect value={selectedMonth} onChange={setSelectedMonth} />
            {/* Animated Status Pill */}
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-950/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </span>
              <span>Collection Active</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 border border-white/10 rounded-xl px-3 py-1.5 bg-white/[0.03] backdrop-blur-md">
              <Clock size={13} className="text-white stroke-white" />
              <span>Real-Time Sync</span>
            </div>
          </div>
        </motion.div>

        {/* ── Main Payment Entry Form (The Central Hero Focus) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto max-w-2xl"
        >
          <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-black/40 p-4 min-[400px]:p-6 sm:p-9 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] overflow-visible">
            {/* Subtle top specular glow line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-75 rounded-t-3xl" />

            {/* Form Title & Tag */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Sparkles size={12} className="text-white stroke-white" />
                  Record Received Money
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  New Payment Entry
                </h2>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] border border-white/10 text-white">
                <Coins size={16} className="text-white stroke-white" />
              </div>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200 backdrop-blur-md shadow-md"
                >
                  <AlertCircle size={16} className="text-white stroke-white shrink-0 mt-0.5" />
                  <span className="font-medium">{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success Message Banner */}
            <AnimatePresence>
              {successBanner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/50 p-4 text-emerald-200 backdrop-blur-2xl shadow-[0_12px_36px_rgba(16,185,129,0.25)] flex items-center gap-3.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-white shadow-[0_0_12px_rgba(52,211,153,0.5)]">
                    <CheckCircle2 size={22} className="text-white stroke-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white text-sm">
                      Payment Recorded Successfully!
                    </p>
                    <p className="text-xs text-emerald-300/90 mt-0.5">
                      Received <strong className="text-white">PKR {successBanner.amount.toLocaleString()}</strong> from{" "}
                      <strong className="text-white">{successBanner.name}</strong> via{" "}
                      <strong className="text-white">{successBanner.method}</strong>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Field A: Person's Name via Custom Dropdown */}
              <div>
                <CustomDropdown
                  label="Who Paid the Kameti?"
                  required
                  value={name}
                  onChange={(val) => {
                    setName(val);
                    if (errorMsg) setErrorMsg("");
                  }}
                  options={memberOptions}
                  placeholder="Select a member from circle roster..."
                  icon={User}
                  searchable={true}
                  excludeSelected
                />
                {members.length === 0 && !collectionLoading && (
                  <p className="mt-2 text-xs text-amber-300">
                    Add registered members before recording a payment.
                  </p>
                )}
                {members.length > 0 && memberOptions.length === 0 && (
                  <p className="mt-2 text-xs text-emerald-300">
                    All registered members have paid for {getPaymentMonthLabel(selectedMonth)}.
                  </p>
                )}
              </div>

              {/* Field B: Payment account */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
                  Where Did You Receive the Payment? <span className="text-rose-400">*</span>
                </label>
                <p className="text-[11px] text-slate-400 mb-3">
                  All accounts are registered to {PAYMENT_ACCOUNT_HOLDER}.
                </p>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
                  {PAYMENT_ACCOUNTS.map((account) => {
                    const isSelected = method === account.name;
                    return (
                      <button
                        key={account.name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setMethod(account.name)}
                        className={`flex min-w-0 items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                          isSelected
                            ? "border-white/40 bg-white/[0.09] shadow-[0_0_22px_rgba(255,255,255,0.08)]"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                            style={{
                              color: account.color,
                              backgroundColor: `${account.color}20`,
                              borderColor: `${account.color}55`,
                            }}
                          >
                            <Wallet size={19} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-white">
                              {account.name}
                            </span>
                            <span className="block truncate text-[11px] text-slate-400">
                              {PAYMENT_ACCOUNT_HOLDER}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-emerald-400 bg-emerald-500"
                              : "border-white/20"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field C: Fixed payment amount */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  How Much Money Did You Collect? <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3" role="radiogroup" aria-label="Payment amount">
                  {PAYMENT_AMOUNTS.map((option) => {
                    const selected = amount === String(option);
                    return (
                      <label
                        key={option}
                        className={`relative flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 transition-all duration-200 focus-within:ring-2 focus-within:ring-emerald-400/40 ${
                          selected
                            ? "border-emerald-400/60 bg-emerald-500/15 text-white shadow-[0_0_20px_rgba(16,185,129,0.18)]"
                            : "border-white/10 bg-black/35 text-slate-300 hover:border-white/25 hover:bg-white/[0.05]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment-amount"
                          value={option}
                          checked={selected}
                          onChange={(event) => {
                            setAmount(event.target.value);
                            if (errorMsg) setErrorMsg("");
                          }}
                          required
                          className="sr-only"
                        />
                        <span className="min-w-0">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Amount
                          </span>
                          <span className="mt-0.5 block whitespace-nowrap text-base font-extrabold sm:text-lg">
                            Rs. {option.toLocaleString()}
                          </span>
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-emerald-300 bg-emerald-400 text-emerald-950"
                              : "border-white/25 bg-black/20 text-transparent"
                          }`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Optional Field: Reference Note */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Reference / Transaction Note <span className="text-[10px] font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. Turn 4 contribution, Cash deposited, App slip"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-white/25 focus:outline-none"
                />
              </div>

              {/* Field D: Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting || collectionLoading || members.length === 0 || memberOptions.length === 0}
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="record-payment-button group relative flex w-full items-center justify-center gap-2.5 rounded-2xl py-4 text-base font-extrabold text-white transition-all duration-200 disabled:cursor-not-allowed"
              >
                <span>Record Payment</span>
                <ArrowRight
                  size={18}
                  className="text-white stroke-white transition-transform duration-200 group-hover:translate-x-1.5"
                />
              </motion.button>
            </form>
          </div>
        </motion.div>

        {/* ── Collection Overview and Four-Account Donut Chart ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <TrendingUp size={16} className="text-white stroke-white" />
              <span>Collection Overview</span>
            </h3>
            <span className="text-xs text-slate-400">
              Live updates from records
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-1">
              <motion.div
                whileHover={{ y: -3 }}
                className="card-smooth p-5 flex flex-col justify-between relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Total Collected
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                    <Coins size={18} />
                  </div>
                </div>
                <div className="mt-2 min-w-0">
                  <p className="break-words text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    PKR {stats.total.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
                    <ShieldCheck size={12} />
                    <span>Collected for {getPaymentMonthLabel(selectedMonth)}</span>
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                className="card-smooth p-5 flex flex-col justify-between relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Total Transactions
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 border border-purple-500/30 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
                    <Receipt size={18} />
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {stats.count}{" "}
                    <span className="text-sm font-normal text-slate-400">Entries</span>
                  </p>
                  <p className="text-[11px] text-purple-300 font-medium mt-1">
                    Verified payment submissions
                  </p>
                </div>
              </motion.div>
            </div>

            <PaymentAccountChart records={monthRecords} />
          </div>
        </motion.div>

        {/* ── Recent Payment Records (Transaction Table) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="card-smooth p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <Receipt size={17} className="text-white stroke-white" />
                <span>Recent Payment Records</span>
                <span className="ml-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                  {filteredRecords.length}
                </span>
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {getPaymentMonthLabel(selectedMonth)} payments · older records without a month remain visible as unassigned
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                className="payment-record-search-icon absolute left-3 top-1/2 -translate-y-1/2 text-white stroke-white pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or method..."
                className="input-clean pl-9 text-xs py-2"
              />
            </div>
          </div>

          {collectionLoading ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
              Loading shared payment records...
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-white border border-white/10 mb-3">
                <Receipt size={24} className="text-white stroke-white" />
              </div>
              <p className="font-semibold text-white">No payment records found</p>
              <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                {search
                  ? "No transactions match your search filter."
                  : "Select a member from the dropdown above and click 'Record Payment' to add your first payment entry."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-hidden rounded-2xl border border-white/10">
                <div className="table-wrap">
                  <table className="table-clean">
                    <thead>
                      <tr>
                        <th className="text-left">Person's Name</th>
                        <th className="text-left">Payment Method</th>
                        <th className="text-left">Amount (PKR)</th>
                        <th className="text-left">Date & Time</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence>
                        {filteredRecords.map((r) => {
                          const account = PAYMENT_ACCOUNTS.find(
                            (item) => item.name === r.method
                          );
                          const accountColor = account?.color ?? "#94a3b8";
                          return (
                          <motion.tr
                            key={r.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.2 }}
                            className="group hover:bg-white/[0.035]"
                          >
                            {/* Person's Name */}
                            <td className="font-semibold text-white">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/10 text-xs font-bold text-white">
                                  {r.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <span className="inline-flex flex-wrap items-center gap-2 font-bold">
                                    {r.name}
                                    {r.month === selectedMonth && r.memberId ? (
                                      <StatusBadge status="paid" />
                                    ) : null}
                                  </span>
                                  <p className="text-[10px] font-medium text-cyan-300">
                                    {getPaymentMonthLabel(r.month)}
                                  </p>
                                  {r.reference && (
                                    <p className="text-[11px] text-slate-400 font-normal">
                                      {r.reference}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Payment Method Badge */}
                            <td>
                              <span
                                className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
                                style={{
                                  color: accountColor,
                                  borderColor: `${accountColor}66`,
                                  backgroundColor: `${accountColor}18`,
                                }}
                              >
                                <Wallet size={12} />
                                <span className="truncate">
                                  {account ? account.name : `${r.method} (legacy)`}
                                </span>
                              </span>
                            </td>

                            {/* Amount */}
                            <td className="font-extrabold text-emerald-400 text-base">
                              PKR {Number(r.amount).toLocaleString()}
                            </td>

                            {/* Date & Time */}
                            <td className="text-slate-300 text-xs">
                              <div>{r.formattedDate}</div>
                              <div className="text-[11px] text-slate-400 font-medium">
                                {r.formattedTime}
                              </div>
                            </td>

                            {/* Delete Action */}
                            <td className="text-right">
                              <button
                                onClick={() => setDeletingId(r.id)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-white/10 text-white hover:border-rose-500/40 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
                                title="Delete Record"
                              >
                                <Trash2 size={14} className="text-white stroke-white" />
                              </button>
                            </td>
                          </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List View */}
              <div className="grid gap-3 md:hidden">
                <AnimatePresence>
                  {filteredRecords.map((r) => {
                    const account = PAYMENT_ACCOUNTS.find(
                      (item) => item.name === r.method
                    );
                    const accountColor = account?.color ?? "#94a3b8";
                    return (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5 backdrop-blur-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 font-bold text-white text-base">
                            {r.name}
                            {r.month === selectedMonth && r.memberId ? (
                              <StatusBadge status="paid" />
                            ) : null}
                          </p>
                          <p className="text-[10px] font-medium text-cyan-300">
                            {getPaymentMonthLabel(r.month)}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span
                              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                              style={{
                                color: accountColor,
                                borderColor: `${accountColor}66`,
                                backgroundColor: `${accountColor}18`,
                              }}
                            >
                              <Wallet size={10} />
                              <span>{account ? account.name : `${r.method} (legacy)`}</span>
                            </span>
                            <span className="text-xs text-slate-400">
                              {r.formattedDate} · {r.formattedTime}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => setDeletingId(r.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white hover:bg-rose-950/40 hover:text-rose-300"
                        >
                          <Trash2 size={14} className="text-white stroke-white" />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-xs text-slate-400">Amount Paid:</span>
                        <span className="text-lg font-bold text-emerald-400">
                          PKR {Number(r.amount).toLocaleString()}
                        </span>
                      </div>
                    </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* ── Confirmation Dialog for Deleting Record ── */}
      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Payment Record?"
        message="Are you sure you want to delete this payment record from the collection ledger? This action cannot be undone."
        confirmLabel="Delete Record"
        tone="danger"
        onCancel={() => setDeletingId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
