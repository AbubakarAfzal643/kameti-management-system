import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { Member } from "../models/Member.js";
import { Contribution } from "../models/Contribution.js";
import { Payout } from "../models/Payout.js";
import { httpError } from "../middleware/errorHandler.js";
import { todayISO } from "../utils/dates.js";
import {
  audit,
  getOrCreateKameti,
  memberStats,
  serializeMember,
} from "../services/kametiService.js";

const router = Router();

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const members = await Member.find({ kametiId: kameti._id, status: "active" }).sort({ memberNumber: 1 });
    const items = await Promise.all(
      members.map(async (member) => ({
        ...serializeMember(member),
        stats: await memberStats(kameti._id, member._id),
      }))
    );
    res.json({ members: items, memberLimit: kameti.memberLimit, kametiStatus: kameti.status });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const fullName = String(req.body.fullName || "").trim();
    const phone = String(req.body.phone || "").trim();
    const memberNumber = Number(req.body.memberNumber);
    if (fullName.length < 2) throw httpError(400, "Full name is required.");
    if (!Number.isInteger(memberNumber) || memberNumber < 1 || memberNumber > 15) {
      throw httpError(400, "Member number must be between 1 and 15.");
    }
    if (phone && !/^0\d{10}$/.test(phone) && !/^\+92\d{10}$/.test(phone)) {
      throw httpError(400, "Phone should be a Pakistani number such as 03XXXXXXXXX.");
    }
    const count = await Member.countDocuments({ kametiId: kameti._id, status: "active" });
    if (count >= kameti.memberLimit) {
      throw httpError(400, `Cannot add more than ${kameti.memberLimit} members.`);
    }
    if (kameti.status !== "draft") {
      throw httpError(400, "Members cannot be added after the Kameti is activated.");
    }
    const exists = await Member.findOne({ kametiId: kameti._id, memberNumber });
    if (exists) throw httpError(409, "That member number is already in use.");

    const member = await Member.create({
      kametiId: kameti._id,
      fullName,
      phone,
      memberNumber,
      payoutTurn: null,
      dateAdded: todayISO(),
      status: "active",
    });
    await audit(kameti._id, "create_member", "Member", member._id, { fullName, memberNumber });
    res.status(201).json({ member: serializeMember(member) });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const member = await Member.findOne({ _id: req.params.id, kametiId: kameti._id, status: "active" });
    if (!member) throw httpError(404, "Member not found.");
    const fullName = String(req.body.fullName || "").trim();
    const phone = String(req.body.phone || "").trim();
    if (fullName.length < 2) throw httpError(400, "Full name is required.");
    if (phone && !/^0\d{10}$/.test(phone) && !/^\+92\d{10}$/.test(phone)) {
      throw httpError(400, "Phone should be a Pakistani number such as 03XXXXXXXXX.");
    }

    if (req.body.memberNumber !== undefined && Number(req.body.memberNumber) !== member.memberNumber) {
      if (kameti.status !== "draft") {
        throw httpError(400, "Member numbers cannot change after activation.");
      }
      const memberNumber = Number(req.body.memberNumber);
      const clash = await Member.findOne({ kametiId: kameti._id, memberNumber, _id: { $ne: member._id } });
      if (clash) throw httpError(409, "That member number is already in use.");
      member.memberNumber = memberNumber;
    }

    if (req.body.payoutTurn !== undefined) {
      if (kameti.status !== "draft") {
        throw httpError(400, "Payout turns are locked after activation.");
      }
      const turn = req.body.payoutTurn === null || req.body.payoutTurn === "" ? null : Number(req.body.payoutTurn);
      if (turn !== null) {
        if (!Number.isInteger(turn) || turn < 1 || turn > kameti.memberLimit) {
          throw httpError(400, "Payout turn is invalid.");
        }
        const clash = await Member.findOne({
          kametiId: kameti._id,
          payoutTurn: turn,
          status: "active",
          _id: { $ne: member._id },
        });
        if (clash) throw httpError(409, `Payout turn ${turn} is already assigned to ${clash.fullName}.`);
      }
      member.payoutTurn = turn;
    }

    member.fullName = fullName;
    member.phone = phone;
    await member.save();
    await audit(kameti._id, "update_member", "Member", member._id, { fullName });
    res.json({ member: serializeMember(member) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    if (kameti.status !== "draft") {
      throw httpError(400, "Members cannot be removed after the Kameti has started.");
    }
    const member = await Member.findOne({ _id: req.params.id, kametiId: kameti._id, status: "active" });
    if (!member) throw httpError(404, "Member not found.");
    await Contribution.deleteMany({ memberId: member._id, amountPaidPaisa: 0 });
    await Payout.deleteMany({ memberId: member._id, status: "scheduled" });
    await Member.deleteOne({ _id: member._id });
    await audit(kameti._id, "remove_member", "Member", member._id, { fullName: member.fullName });
    res.json({ message: "Member removed." });
  } catch (err) {
    next(err);
  }
});

router.post("/payout-order", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    if (kameti.status !== "draft") {
      throw httpError(400, "Payout order cannot be changed after activation.");
    }
    const assignments = Array.isArray(req.body.assignments) ? req.body.assignments : [];
    const members = await Member.find({ kametiId: kameti._id, status: "active" });
    if (assignments.length !== members.length) {
      throw httpError(400, "Provide a payout turn for every member.");
    }
    const turns = assignments.map((a) => Number(a.payoutTurn));
    if (new Set(turns).size !== turns.length) throw httpError(400, "Payout turns must be unique.");
    for (const item of assignments) {
      const member = members.find((m) => String(m._id) === String(item.memberId));
      if (!member) throw httpError(400, "Assignment includes an unknown member.");
      member.payoutTurn = Number(item.payoutTurn);
      await member.save();
    }
    kameti.payoutOrderMethod = "manual";
    await kameti.save();
    await audit(kameti._id, "assign_payout_order", "Member", "", { count: assignments.length });
    res.json({ message: "Payout order saved." });
  } catch (err) {
    next(err);
  }
});

router.post("/random-draw", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    if (kameti.status !== "draft") {
      throw httpError(400, "The randomized draw cannot run after activation.");
    }
    if (kameti.randomDrawCompleted && !req.body.confirmRedraw) {
      throw httpError(
        409,
        "A randomized draw was already completed. Pass confirmRedraw=true only if you intentionally want to replace the saved order while the Kameti is still in draft."
      );
    }
    const members = await Member.find({ kametiId: kameti._id, status: "active" });
    if (members.length < 2) throw httpError(400, "Add at least 2 members before drawing.");
    const shuffled = shuffle(members);
    shuffled.forEach((member, index) => {
      member.payoutTurn = index + 1;
    });
    await Promise.all(shuffled.map((m) => m.save()));
    kameti.payoutOrderMethod = "random";
    kameti.randomDrawCompleted = true;
    await kameti.save();
    await audit(kameti._id, "random_draw", "Member", "", {
      order: shuffled.map((m) => ({ id: m._id, name: m.fullName, turn: m.payoutTurn })),
    });
    res.json({
      message: "Randomized payout order saved.",
      members: shuffled.map(serializeMember),
    });
  } catch (err) {
    next(err);
  }
});

router.post("/clear-payout-order", requireAdmin, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    if (kameti.status !== "draft") {
      throw httpError(400, "Payout order cannot be cleared after activation.");
    }
    await Member.updateMany({ kametiId: kameti._id, status: "active" }, { $set: { payoutTurn: null } });
    kameti.randomDrawCompleted = false;
    await kameti.save();
    await audit(kameti._id, "clear_payout_order", "Member", "", {});
    res.json({ message: "Payout turns cleared. You can assign them again or run a new draw." });
  } catch (err) {
    next(err);
  }
});

export default router;
