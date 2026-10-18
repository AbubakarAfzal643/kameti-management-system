import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Contribution } from "../models/Contribution.js";
import { Payout } from "../models/Payout.js";
import { Member } from "../models/Member.js";
import { formatPkrFromPaisa } from "../utils/money.js";
import { getOrCreateKameti } from "../services/kametiService.js";

const router = Router();

function csvEscape(value) {
  const s = String(value ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function buildHistory(kametiId) {
  const members = await Member.find({ kametiId });
  const map = Object.fromEntries(members.map((m) => [String(m._id), m]));
  const contributions = await Contribution.find({ kametiId, amountPaidPaisa: { $gt: 0 } });
  const payouts = await Payout.find({ kametiId, status: "completed" });

  const contribRows = contributions.map((c) => ({
    date: c.paymentDate || c.updatedAt?.toISOString()?.slice(0, 10),
    memberName: map[String(c.memberId)]?.fullName || "",
    type: "contribution",
    amountPaisa: c.amountPaidPaisa,
    amountLabel: formatPkrFromPaisa(c.amountPaidPaisa),
    related: `Installment ${c.installmentNumber}`,
    status: c.status,
    transactionRef: c.transactionRef || "",
    notes: c.notes || "",
  }));

  const payoutRows = payouts.map((p) => ({
    date: p.actualPayoutDate || p.updatedAt?.toISOString()?.slice(0, 10),
    memberName: map[String(p.memberId)]?.fullName || "",
    type: "payout",
    amountPaisa: p.expectedAmountPaisa,
    amountLabel: formatPkrFromPaisa(p.expectedAmountPaisa),
    related: `Turn ${p.turnNumber}`,
    status: p.status,
    transactionRef: p.transactionRef || "",
    notes: p.notes || "",
  }));

  return [...contribRows, ...payoutRows].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    let items = await buildHistory(kameti._id);
    if (req.query.type) items = items.filter((i) => i.type === req.query.type);
    if (req.query.search) {
      const q = String(req.query.search).toLowerCase();
      items = items.filter(
        (i) =>
          i.memberName.toLowerCase().includes(q) ||
          i.transactionRef.toLowerCase().includes(q) ||
          i.related.toLowerCase().includes(q)
      );
    }
    res.json({ history: items });
  } catch (err) {
    next(err);
  }
});

router.get("/export.csv", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const items = await buildHistory(kameti._id);
    const header = [
      "Date",
      "Member",
      "Type",
      "Amount",
      "Related",
      "Status",
      "Transaction reference",
      "Notes",
    ];
    const lines = [
      header.join(","),
      ...items.map((i) =>
        [
          i.date,
          i.memberName,
          i.type,
          i.amountLabel,
          i.related,
          i.status,
          i.transactionRef,
          i.notes,
        ]
          .map(csvEscape)
          .join(",")
      ),
    ];
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", "attachment; filename=kameti-history.csv");
    res.send(lines.join("\n"));
  } catch (err) {
    next(err);
  }
});

export default router;
