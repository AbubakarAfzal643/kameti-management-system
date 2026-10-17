import { useEffect, useState } from "react";
import { activateKameti, fetchKameti, generateSchedules, saveKameti } from "../api.js";
import { formatDate } from "../utils/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { ConfirmDialog } from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";

const empty = {
  name: "",
  description: "",
  memberLimit: 12,
  monthlyContributionRupees: 5000,
  startDate: "",
  contributionDueDay: 5,
  firstPayoutDate: "",
  payoutOrderMethod: "manual",
};

export default function Settings() {
  const { push } = useToast();
  const [kameti, setKameti] = useState(null);
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const data = await fetchKameti();
    setKameti(data.kameti);
    setForm({
      name: data.kameti.name,
      description: data.kameti.description || "",
      memberLimit: data.kameti.memberLimit,
      monthlyContributionRupees: data.kameti.monthlyContributionRupees,
      startDate: data.kameti.startDate,
      contributionDueDay: data.kameti.contributionDueDay,
      firstPayoutDate: data.kameti.firstPayoutDate,
      payoutOrderMethod: data.kameti.payoutOrderMethod,
    });
  }

  useEffect(() => {
    load()
      .then(() => setError(""))
      .catch((err) => {
        setError(err.message);
        push(err.message, "error");
      });
  }, [push]);

  const locked = kameti && kameti.status !== "draft";

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await saveKameti(form);
      setKameti(data.kameti);
      push("Settings saved");
    } catch (err) {
      push(err.message, "error");
    }
  }

  async function activate() {
    try {
      const data = await activateKameti();
      push(data.message);
      setConfirm(null);
      await load();
    } catch (err) {
      push(err.message, "error");
    }
  }

  if (error && !kameti) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-muted">
        Settings could not be loaded. Start the API and connect MongoDB Atlas, then refresh.
      </p>
    );
  }
  if (!kameti) return <p className="text-sm text-muted">Loading settings…</p>;

  const summary = [
    ["Total members (configured)", kameti.totalMembers],
    ["Members added", kameti.actualMemberCount],
    ["Monthly contribution", kameti.monthlyContributionLabel],
    ["Expected monthly collection", kameti.expectedMonthlyCollectionLabel],
    ["Total scheduled contributions", kameti.totalScheduledContributionsLabel],
    ["Expected gross payout / cycle", kameti.expectedGrossPayoutLabel],
    ["Estimated completion", formatDate(kameti.estimatedCycleCompletionDate)],
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr,0.8fr]">
      <form onSubmit={submit} className="space-y-4 card-smooth p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-ink">Kameti details</h2>
          <StatusBadge status={kameti.status} />
        </div>
        <label className="block text-sm font-medium text-ink">
          Kameti name
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 input-clean"
          />
        </label>
        <label className="block text-sm font-medium text-ink">
          Description (optional)
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 input-clean"
            rows={2}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Number of members
            <input
              required
              type="number"
              min="2"
              max="15"
              disabled={locked}
              value={form.memberLimit}
              onChange={(e) => setForm({ ...form, memberLimit: Number(e.target.value) })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Monthly contribution (PKR)
            <input
              required
              type="number"
              min="100"
              disabled={locked}
              value={form.monthlyContributionRupees}
              onChange={(e) => setForm({ ...form, monthlyContributionRupees: Number(e.target.value) })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Start date
            <input
              required
              type="date"
              disabled={locked}
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Contribution due day
            <input
              required
              type="number"
              min="1"
              max="28"
              disabled={locked}
              value={form.contributionDueDay}
              onChange={(e) => setForm({ ...form, contributionDueDay: Number(e.target.value) })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            First payout date
            <input
              required
              type="date"
              disabled={locked}
              value={form.firstPayoutDate}
              onChange={(e) => setForm({ ...form, firstPayoutDate: e.target.value })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Payout order method
            <select
              disabled={locked}
              value={form.payoutOrderMethod}
              onChange={(e) => setForm({ ...form, payoutOrderMethod: e.target.value })}
              className="mt-1 input-clean disabled:bg-gray-50 disabled:text-muted"
            >
              <option value="manual">Manually assigned</option>
              <option value="random">Randomized draw</option>
            </select>
          </label>
        </div>
        {locked ? (
          <p className="text-xs text-muted">
            Schedule fields are locked after activation so historical payments and payouts stay intact. Name and
            description can still be edited.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2.5 pt-2">
          <button className="btn-primary-clean">Save settings</button>
          {!locked ? (
            <button
              type="button"
              onClick={() => setConfirm("activate")}
              className="btn-secondary-clean"
            >
              Activate Kameti
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                generateSchedules()
                  .then((res) => push(res.message))
                  .catch((err) => push(err.message, "error"))
              }
              className="btn-secondary-clean"
            >
              Refresh missing schedule rows
            </button>
          )}
        </div>
      </form>

      <aside className="space-y-4">
        <section className="card-smooth p-6">
          <h2 className="font-semibold">Calculated summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {summary.map(([label, value]) => (
              <li key={label} className="flex items-start justify-between gap-3">
                <span className="text-muted">{label}</span>
                <span className="text-right font-medium">{value}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-muted">{kameti.collectionAssumption}</p>
          <p className="mt-2 text-xs leading-5 text-muted">
            Example: 12 members contributing Rs. 5,000 produces Rs. 60,000 expected monthly collection.
          </p>
        </section>
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          This app has no login. Use it only on a trusted computer or private network. Do not publish it on the open
          internet with writable access to financial records.
        </section>
      </aside>

      <ConfirmDialog
        open={confirm === "activate"}
        title="Activate this Kameti?"
        message="Activation generates contribution and payout schedules. Member list, contribution amount, and dates will then be locked so completed payments are not rewritten."
        confirmLabel="Activate"
        tone="primary"
        onCancel={() => setConfirm(null)}
        onConfirm={activate}
      />
    </div>
  );
}
