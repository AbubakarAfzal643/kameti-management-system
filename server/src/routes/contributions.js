import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { Contribution } from "../models/Contribution.js";
import { Member } from "../models/Member.js";
import { httpError } from "../middleware/errorHandler.js";
import { rupeesToPaisa } from "../utils/money.js";
import { todayISO } from "../utils/dates.js";
import {
  audit,
  contributionStatus,
  getOrCreateKameti,
  refreshContributionStatuses,
  serializeContribution,
} from "../services/kametiService.js";

const router = Router();

async function memberMap(kametiId) {
  const members = await Member.find({ kametiId });
  return Object.fromEntries(members.map((m) => [String(m._id), m]));
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    await refreshContributionStatuses(kameti._id);
    const filter = { kametiId: kameti._id };
    if (req.query.memberId) filter.memberId = req.query.memberId;
    if (req.query.installmentNumber) filter.installmentNumber = Number(req.query.installmentNumber);
    const docs = await Contribution.find(filter).sort({ installmentNumber: 1, dueDate: 1 });
    const members = await memberMap(kameti._id);
    let items = docs.map((d) => serializeContribution(d, members[String(d.memberId)]));
    if (req.query.status) {
      items = items.filter((i) => i.status === req.query.status);
    }
    if (req.query.search) {
      const q = String(req.query.search).toLowerCase();
      items = items.filter((i) => i.memberName.toLowerCase().includes(q) || String(i.transactionRef).toLowerCase().includes(q));
    }
    res.json({ contributions: items });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/pay", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const doc = await Contribution.findOne({ _id: req.params.id, kametiId: kameti._id });
    if (!doc) throw httpError(404, "Contribution not found.");
    const current = contributionStatus(doc);
    if (current === "paid") {
      throw httpError(400, "This installment is already fully paid. Use correction if you need to change it.");
    }
    const amountRupees = req.body.amountRupees;
    const amountPaisa =
      req.body.amountPaisa !== undefined ? Number(req.body.amountPaisa) : rupeesToPaisa(amountRupees);
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0) {
      throw httpError(400, "Enter a valid amount received.");
    }
    const nextPaid = doc.amountPaidPaisa + amountPaisa;
    if (nextPaid > doc.amountDuePaisa) {
      throw httpError(400, "Amount received cannot exceed the amount due.");
    }
    doc.amountPaidPaisa = nextPaid;
    doc.paymentDate = req.body.paymentDate || todayISO();
    doc.transactionRef = String(req.body.transactionRef || "").trim();
    doc.notes = String(req.body.notes || "").trim();
    doc.status = contributionStatus(doc);
    await doc.save();
    await audit(kameti._id, "record_contribution", "Contribution", doc._id, {
      amountPaisa,
      paymentDate: doc.paymentDate,
    });
    const member = await Member.findById(doc.memberId);
    res.json({ contribution: serializeContribution(doc, member), message: "Payment recorded." });
  } catch (err) {
    next(err);
  }
});

router.put("/:id/correct", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const doc = await Contribution.findOne({ _id: req.params.id, kametiId: kameti._id });
    if (!doc) throw httpError(404, "Contribution not found.");
    const amountPaisa =
      req.body.amountPaisa !== undefined ? Number(req.body.amountPaisa) : rupeesToPaisa(req.body.amountRupees ?? 0);
    if (!Number.isInteger(amountPaisa) || amountPaisa < 0 || amountPaisa > doc.amountDuePaisa) {
      throw httpError(400, "Corrected amount must be between 0 and the amount due.");
    }
    doc.amountPaidPaisa = amountPaisa;
    doc.paymentDate = amountPaisa === 0 ? null : req.body.paymentDate || doc.paymentDate || todayISO();
    if (req.body.transactionRef !== undefined) doc.transactionRef = String(req.body.transactionRef).trim();
    if (req.body.notes !== undefined) doc.notes = String(req.body.notes).trim();
    doc.status = contributionStatus(doc);
    await doc.save();
    await audit(kameti._id, "correct_contribution", "Contribution", doc._id, { amountPaisa });
    const member = await Member.findById(doc.memberId);
    res.json({ contribution: serializeContribution(doc, member), message: "Contribution updated." });
  } catch (err) {
    next(err);
  }
});

export default router;
