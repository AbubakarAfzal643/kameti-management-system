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

const ADMIN_MEMBER_NUMBER = 1;

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();

    // Auto-heal admin member (Member #1) to Turn 1 if lost after random-draw
    const adminMember = await Member.findOne({
      kametiId: kameti._id,
      memberNumber: ADMIN_MEMBER_NUMBER,
      status: "active",
    });
    if (adminMember && adminMember.payoutTurn !== ADMIN_MEMBER_NUMBER) {
      const anyOtherAssigned = await Member.exists({
        kametiId: kameti._id,
        status: "active",
        memberNumber: { $ne: ADMIN_MEMBER_NUMBER },
        payoutTurn: { $ne: null },
      });
      if (anyOtherAssigned || kameti.randomDrawCompleted) {
        adminMember.payoutTurn = ADMIN_MEMBER_NUMBER;
        await Member.updateOne(
          { _id: adminMember._id },
          { $set: { payoutTurn: ADMIN_MEMBER_NUMBER } }
        );
      }
    }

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
    if (memberNumber === ADMIN_MEMBER_NUMBER) {
      const turnOwner = await Member.findOne({
        kametiId: kameti._id,
        status: "active",
        payoutTurn: ADMIN_MEMBER_NUMBER,
      });
      if (turnOwner) throw httpError(409, "Turn 1 is reserved for member No. 1.");
    }

    const member = await Member.create({
      kametiId: kameti._id,
      fullName,
      phone,
      memberNumber,
      payoutTurn: memberNumber === ADMIN_MEMBER_NUMBER ? 1 : null,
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
      if (member.memberNumber === ADMIN_MEMBER_NUMBER) {
        throw httpError(400, "Member No. 1 is reserved for the admin.");
      }
      const memberNumber = Number(req.body.memberNumber);
      const clash = await Member.findOne({ kametiId: kameti._id, memberNumber, _id: { $ne: member._id } });
      if (clash) throw httpError(409, "That member number is already in use.");
      member.memberNumber = memberNumber;
    }

    if (
      kameti.status === "draft" &&
      (req.body.payoutTurn !== undefined || member.memberNumber === ADMIN_MEMBER_NUMBER)
    ) {
      const turn =
        member.memberNumber === ADMIN_MEMBER_NUMBER
          ? ADMIN_MEMBER_NUMBER
          : req.body.payoutTurn === null || req.body.payoutTurn === ""
            ? null
            : Number(req.body.payoutTurn);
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
    const firstMember = members.find((member) => member.memberNumber === ADMIN_MEMBER_NUMBER);
    for (const item of assignments) {
      const member = members.find((m) => String(m._id) === String(item.memberId));
      if (!member) throw httpError(400, "Assignment includes an unknown member.");
      const turn = Number(item.payoutTurn);
      if (!Number.isInteger(turn) || turn < 1 || turn > members.length) {
        throw httpError(400, "Payout turn is invalid.");
      }
      if (
        firstMember &&
        ((member._id.equals(firstMember._id) && turn !== ADMIN_MEMBER_NUMBER) ||
          (!member._id.equals(firstMember._id) && turn === ADMIN_MEMBER_NUMBER))
      ) {
        throw httpError(400, "Turn 1 is reserved for member No. 1.");
      }
      member.payoutTurn = turn;
    }
    await Member.updateMany({ kametiId: kameti._id, status: "active" }, { $set: { payoutTurn: null } });
    await Promise.all(
      members.map((member) =>
        Member.updateOne(
          { _id: member._id },
          { $set: { payoutTurn: member.payoutTurn } }
        )
      )
    );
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
    
    // Explicitly identify Admin (Member #1) so Turn 1 is unconditionally preserved
    const firstMember = members.find((member) => Number(member.memberNumber) === ADMIN_MEMBER_NUMBER);
    const otherMembers = members.filter((member) => Number(member.memberNumber) !== ADMIN_MEMBER_NUMBER);
    const shuffled = shuffle(otherMembers);
    
    if (firstMember) {
      firstMember.payoutTurn = ADMIN_MEMBER_NUMBER;
    }
    shuffled.forEach((member, index) => {
      member.payoutTurn = index + (firstMember ? 2 : 1);
    });

    const ordered = firstMember ? [firstMember, ...shuffled] : shuffled;

    // Reset all turns first, then write explicitly to DB
    await Member.updateMany({ kametiId: kameti._id, status: "active" }, { $set: { payoutTurn: null } });
    await Promise.all(
      ordered.map((m) =>
        Member.updateOne(
          { _id: m._id },
          { $set: { payoutTurn: m.payoutTurn } }
        )
      )
    );

    kameti.firstPayoutDate = "2026-11-10";
    kameti.payoutOrderMethod = "random";
    kameti.randomDrawCompleted = true;
    await kameti.save();
    await audit(kameti._id, "random_draw", "Member", "", {
      order: ordered.map((m) => ({ id: m._id, name: m.fullName, turn: m.payoutTurn })),
    });
    res.json({
      message: "Randomized payout order saved. Turn 1 is assigned to Admin.",
      members: ordered.map(serializeMember),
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
    await Member.updateMany(
      { kametiId: kameti._id, status: "active" },
      { $set: { payoutTurn: null } }
    );
    await Member.updateOne(
      { kametiId: kameti._id, status: "active", memberNumber: ADMIN_MEMBER_NUMBER },
      { $set: { payoutTurn: ADMIN_MEMBER_NUMBER } }
    );
    kameti.randomDrawCompleted = false;
    await kameti.save();
    await audit(kameti._id, "clear_payout_order", "Member", "", {});
    res.json({ message: "Payout turns cleared. Member No. 1 remains assigned to Turn 1." });
  } catch (err) {
    next(err);
  }
});

export default router;
