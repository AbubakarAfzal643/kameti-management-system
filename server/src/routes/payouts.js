import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { Payout } from "../models/Payout.js";
import { Member } from "../models/Member.js";
import { httpError } from "../middleware/errorHandler.js";
import { todayISO } from "../utils/dates.js";
import { audit, getOrCreateKameti, serializePayout } from "../services/kametiService.js";

const router = Router();

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const payouts = await Payout.find({ kametiId: kameti._id }).sort({ turnNumber: 1 });
    const members = await Member.find({ kametiId: kameti._id });
    const map = Object.fromEntries(members.map((m) => [String(m._id), m]));
    res.json({
      payouts: payouts.map((p) => serializePayout(p, map[String(p.memberId)])),
      kametiName: kameti.name,
      kametiStatus: kameti.status,
      cycleUpdateNote: kameti.cycleUpdateNote,
      randomDrawCompleted: kameti.randomDrawCompleted,
      payoutOrderMethod: kameti.payoutOrderMethod,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/complete", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const payout = await Payout.findOne({ _id: req.params.id, kametiId: kameti._id });
    if (!payout) throw httpError(404, "Payout not found.");
    if (payout.status === "completed") {
      throw httpError(400, "This payout is already marked completed. Use correction to change it.");
    }
    payout.status = "completed";
    payout.actualPayoutDate = req.body.actualPayoutDate || todayISO();
    payout.transactionRef = String(req.body.transactionRef || "").trim();
    payout.notes = String(req.body.notes || "").trim();
    await payout.save();
    await audit(kameti._id, "complete_payout", "Payout", payout._id, {
      actualPayoutDate: payout.actualPayoutDate,
    });
    const remaining = await Payout.countDocuments({ kametiId: kameti._id, status: "scheduled" });
    if (remaining === 0) {
      kameti.status = "completed";
      await kameti.save();
    }
    const member = await Member.findById(payout.memberId);
    res.json({
      payout: serializePayout(payout, member),
      message: "Payout marked completed in the register. This does not move money between bank accounts.",
    });
  } catch (err) {
    next(err);
  }
});

router.put("/:id/correct", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const payout = await Payout.findOne({ _id: req.params.id, kametiId: kameti._id });
    if (!payout) throw httpError(404, "Payout not found.");
    if (req.body.status === "scheduled") {
      payout.status = "scheduled";
      payout.actualPayoutDate = null;
    } else if (req.body.status === "completed") {
      payout.status = "completed";
      payout.actualPayoutDate = req.body.actualPayoutDate || payout.actualPayoutDate || todayISO();
    }
    if (req.body.transactionRef !== undefined) payout.transactionRef = String(req.body.transactionRef).trim();
    if (req.body.notes !== undefined) payout.notes = String(req.body.notes).trim();
    await payout.save();
    await audit(kameti._id, "correct_payout", "Payout", payout._id, { status: payout.status });
    const member = await Member.findById(payout.memberId);
    res.json({ payout: serializePayout(payout, member), message: "Payout record updated." });
  } catch (err) {
    next(err);
  }
});

export default router;
