import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  Trash2,
  Building2,
  Smartphone,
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
  Percent,
} from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { ConfirmDialog } from "../components/Modal.jsx";
import CustomDropdown from "../components/CustomDropdown.jsx";
import { fetchMembers } from "../api.js";

const STORAGE_KEY = "kameti_collection_records";

const DEFAULT_MEMBERS = [
  "Muhammad Ali",
  "Fatima Noor",
  "Zainab Tariq",
  "Usman Ahmed",
  "Ayesha Khan",
  "Bilal Hassan",
  "Hamza Rauf",
  "Sana Malik",
  "Omer Farooq",
  "Maryam Siddiqui",
];

const INITIAL_RECORDS = [
  {
    id: "rec-1",
    name: "Muhammad Ali",
    method: "UBL",
    amount: 15000,
    timestamp: "2026-10-31T20:15:00.000Z",
    formattedDate: "31 Oct 2026",
    formattedTime: "08:15 PM",
  },
  {
    id: "rec-2",
    name: "Fatima Noor",
    method: "NayaPay",
    amount: 10000,
    timestamp: "2026-10-31T21:45:00.000Z",
    formattedDate: "31 Oct 2026",
    formattedTime: "09:45 PM",
  },
  {
    id: "rec-3",
    name: "Zainab Tariq",
    method: "UBL",
    amount: 25000,
    timestamp: "2026-10-31T22:30:00.000Z",
    formattedDate: "31 Oct 2026",
    formattedTime: "10:30 PM",
  },
];

export default function PaymentCollection() {
  const { push } = useToast();

  // Circle members state from API
  const [members, setMembers] = useState([]);

  // Fetch circle members on mount
  useEffect(() => {
    fetchMembers()
      .then((res) => {
        if (res?.members && Array.isArray(res.members) && res.members.length > 0) {
          setMembers(res.members);
        }
      })
      .catch((err) => {
        console.warn("Could not load circle members from API, using default list:", err);
      });
  }, []);

  // Format member options for custom dropdown
  const memberOptions = useMemo(() => {
    if (members.length > 0) {
      return members.map((m) => ({
        value: m.fullName,
        label: m.fullName,
        subtitle: m.memberNumber
          ? `Member #${m.memberNumber}${m.payoutTurn ? ` · Turn ${m.payoutTurn}` : ""}`
          : undefined,
        icon: User,
      }));
    }
    return DEFAULT_MEMBERS.map((name, idx) => ({
      value: name,
      label: name,
      subtitle: `Member #${idx + 1}`,
      icon: User,
    }));
  }, [members]);

  // Records state with localStorage
  const [records, setRecords] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
      return INITIAL_RECORDS;
    } catch {
      return INITIAL_RECORDS;
    }
  });

  // Form states
  const [name, setName] = useState("");
  const [method, setMethod] = useState("UBL"); // "UBL" | "NayaPay"
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successBanner, setSuccessBanner] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Delete states
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (err) {
      console.error("Failed to save to localStorage:", err);
    }
  }, [records]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = records.reduce((acc, r) => acc + Number(r.amount || 0), 0);
    const count = records.length;
    const ublTotal = records
      .filter((r) => r.method === "UBL")
      .reduce((acc, r) => acc + Number(r.amount || 0), 0);
    const nayapayTotal = records
      .filter((r) => r.method === "NayaPay")
      .reduce((acc, r) => acc + Number(r.amount || 0), 0);

    const ublPercent = total > 0 ? Math.round((ublTotal / total) * 100) : 50;
    const nayapayPercent = total > 0 ? 100 - ublPercent : 50;

    return { total, count, ublTotal, nayapayTotal, ublPercent, nayapayPercent };
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q) ||
        String(r.amount).includes(q)
    );
  }, [records, search]);

  // Handle Form Submission
  function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg("Please select the person who paid the Kameti from the dropdown.");
      return;
    }

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg("Please enter a valid positive amount in PKR.");
      return;
    }

    if (!method) {
      setErrorMsg("Please choose where you received the payment (UBL or NayaPay).");
      return;
    }

    setIsSubmitting(true);

    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const formattedTime = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const newRecord = {
      id: "rec-" + Date.now(),
      name: trimmedName,
      method,
      amount: numAmount,
      reference: reference.trim() || undefined,
      timestamp: now.toISOString(),
      formattedDate,
      formattedTime,
    };

    setTimeout(() => {
      setRecords((prev) => [newRecord, ...prev]);
      setSuccessBanner({
        name: trimmedName,
        amount: numAmount,
        method,
      });

      // Clear form
      setName("");
      setAmount("");
      setReference("");
      setIsSubmitting(false);

      push(`Payment of PKR ${numAmount.toLocaleString()} recorded for ${trimmedName}`, "success");

      // Auto-hide success banner after 4.5s
      setTimeout(() => {
        setSuccessBanner(null);
      }, 4500);
    }, 280);
  }

  // Delete Record
  function confirmDelete() {
    if (!deletingId) return;
    setRecords((prev) => prev.filter((r) => r.id !== deletingId));
    push("Payment record removed", "info");
    setDeletingId(null);
  }

  return (
    <div className="relative min-h-screen space-y-8 select-none pb-16">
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

      <div className="relative z-10 space-y-8">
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

          <div className="flex items-center gap-3">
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
          <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-black/40 p-6 sm:p-9 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] overflow-visible">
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
                />
              </div>

              {/* Field B: Payment Method (UBL / NayaPay large interactive cards) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
                  Where Did You Receive the Payment? <span className="text-rose-400">*</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Option 1: UBL */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMethod("UBL")}
                    className={`relative cursor-pointer rounded-2xl p-4 transition-all duration-200 select-none border ${
                      method === "UBL"
                        ? "border-blue-400/80 bg-gradient-to-br from-blue-950/70 via-indigo-950/50 to-black/60 shadow-[0_0_28px_rgba(59,130,246,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl font-bold text-white transition-all ${
                            method === "UBL"
                              ? "bg-gradient-to-br from-blue-500 to-indigo-700 shadow-lg shadow-blue-500/40 border border-blue-300/40"
                              : "bg-white/[0.08] text-white border border-white/10"
                          }`}
                        >
                          <Building2 size={20} className="text-white stroke-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-white tracking-tight">
                              UBL
                            </span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                              Bank
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            United Bank Limited
                          </p>
                        </div>
                      </div>

                      {/* Selection check pill */}
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                          method === "UBL"
                            ? "border-blue-400 bg-blue-500 text-white shadow-[0_0_10px_#3b82f6]"
                            : "border-white/20 bg-transparent text-transparent"
                        }`}
                      >
                        <Check size={13} strokeWidth={3} className="text-white stroke-white" />
                      </div>
                    </div>
                  </motion.div>

                  {/* Option 2: NayaPay */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMethod("NayaPay")}
                    className={`relative cursor-pointer rounded-2xl p-4 transition-all duration-200 select-none border ${
                      method === "NayaPay"
                        ? "border-cyan-400/80 bg-gradient-to-br from-teal-950/70 via-cyan-950/50 to-black/60 shadow-[0_0_28px_rgba(6,182,212,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl font-bold text-white transition-all ${
                            method === "NayaPay"
                              ? "bg-gradient-to-br from-teal-400 to-cyan-600 shadow-lg shadow-cyan-500/40 border border-cyan-300/40"
                              : "bg-white/[0.08] text-white border border-white/10"
                          }`}
                        >
                          <Smartphone size={20} className="text-white stroke-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold text-white tracking-tight">
                              NayaPay
                            </span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                              Wallet
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Digital App & QR
                          </p>
                        </div>
                      </div>

                      {/* Selection check pill */}
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                          method === "NayaPay"
                            ? "border-teal-400 bg-teal-500 text-white shadow-[0_0_10px_#14b8a6]"
                            : "border-white/20 bg-transparent text-transparent"
                        }`}
                      >
                        <Check size={13} strokeWidth={3} className="text-white stroke-white" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Field C: Amount Collected (Quick Add section completely removed) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  How Much Money Did You Collect? <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <span className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2 py-1 text-xs font-extrabold text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                      PKR
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="Enter amount in PKR (e.g. 15000)"
                    className="w-full rounded-2xl border border-white/15 bg-black/45 py-3.5 pl-20 pr-4 text-xl sm:text-2xl font-bold text-white placeholder-slate-500 shadow-inner transition-all duration-200 focus:border-emerald-400 focus:bg-black/65 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
                  />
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
                disabled={isSubmitting}
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="group relative flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 py-4 text-base font-extrabold text-white shadow-xl shadow-teal-950/80 border border-teal-300/40 hover:from-emerald-400 hover:via-teal-400 hover:to-cyan-400 active:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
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

        {/* ── Payment Collection Overview (3 Animated Statistic Cards) ── */}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Stat Card 1: Total Collected */}
            <motion.div
              whileHover={{ y: -3 }}
              className="card-smooth p-5 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-muted mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total Collected
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-white border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                  <Coins size={18} className="text-white stroke-white" />
                </div>
              </div>

              <div className="mt-2">
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  PKR {stats.total.toLocaleString()}
                </p>
                <p className="text-[11px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
                  <ShieldCheck size={12} className="text-white stroke-white" />
                  <span>Cumulative sum across all methods</span>
                </p>
              </div>
            </motion.div>

            {/* Stat Card 2: Total Transactions */}
            <motion.div
              whileHover={{ y: -3 }}
              className="card-smooth p-5 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-muted mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total Transactions
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-white border border-purple-500/30 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
                  <Receipt size={18} className="text-white stroke-white" />
                </div>
              </div>

              <div className="mt-2">
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {stats.count}{" "}
                  <span className="text-sm font-normal text-slate-400">Entries</span>
                </p>
                <p className="text-[11px] text-purple-300 font-medium mt-1 flex items-center gap-1">
                  <span>Verified payment submissions</span>
                </p>
              </div>
            </motion.div>

            {/* Stat Card 3: UBL / NayaPay Breakdown */}
            <motion.div
              whileHover={{ y: -3 }}
              className="card-smooth p-5 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-muted mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  UBL / NayaPay Split
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-white border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.2)]">
                  <Percent size={18} className="text-white stroke-white" />
                </div>
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-blue-400">UBL: PKR {stats.ublTotal.toLocaleString()}</span>
                  <span className="text-teal-400">NayaPay: PKR {stats.nayapayTotal.toLocaleString()}</span>
                </div>

                {/* Dual-color Progress Split */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/60 border border-white/10 flex">
                  <div
                    style={{ width: `${stats.ublPercent}%` }}
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all duration-500"
                    title={`UBL: ${stats.ublPercent}%`}
                  />
                  <div
                    style={{ width: `${stats.nayapayPercent}%` }}
                    className="h-full bg-gradient-to-r from-teal-400 to-cyan-500 shadow-[0_0_8px_rgba(20,184,166,0.8)] transition-all duration-500"
                    title={`NayaPay: ${stats.nayapayPercent}%`}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                  <span>{stats.ublPercent}% UBL</span>
                  <span>{stats.nayapayPercent}% NayaPay</span>
                </div>
              </div>
            </motion.div>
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
                Saved securely in browser local storage
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white stroke-white pointer-events-none"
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

          {filteredRecords.length === 0 ? (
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
                        {filteredRecords.map((r) => (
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
                                  <span className="font-bold">{r.name}</span>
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
                              {r.method === "UBL" ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-950/50 px-3 py-1 text-xs font-semibold text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.15)]">
                                  <Building2 size={12} className="text-white stroke-white" />
                                  <span>UBL Bank</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/40 bg-teal-950/50 px-3 py-1 text-xs font-semibold text-teal-300 shadow-[0_0_10px_rgba(20,184,166,0.15)]">
                                  <Smartphone size={12} className="text-white stroke-white" />
                                  <span>NayaPay Wallet</span>
                                </span>
                              )}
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
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List View */}
              <div className="grid gap-3 md:hidden">
                <AnimatePresence>
                  {filteredRecords.map((r) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5 backdrop-blur-md"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-white text-base">{r.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {r.method === "UBL" ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/40 bg-blue-950/50 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                                <Building2 size={10} className="text-white stroke-white" />
                                <span>UBL</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-teal-500/40 bg-teal-950/50 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                                <Smartphone size={10} className="text-white stroke-white" />
                                <span>NayaPay</span>
                              </span>
                            )}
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
                  ))}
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
