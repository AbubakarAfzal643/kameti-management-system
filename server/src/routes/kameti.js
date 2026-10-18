import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { Member } from "../models/Member.js";
import { httpError } from "../middleware/errorHandler.js";
import { rupeesToPaisa } from "../utils/money.js";
import {
  audit,
  computeConfigSummary,
  generateSchedules,
  getOrCreateKameti,
  serializeKameti,
} from "../services/kametiService.js";

const router = Router();

function validateSettings(body, { partial = false } = {}) {
  const errors = [];
  const source = body || {};
  const name = source.name;
  const memberLimit = Number(source.memberLimit);
  const dueDay = Number(source.contributionDueDay);
  const method = source.payoutOrderMethod;

  if (!partial || name !== undefined) {
    if (!name || String(name).trim().length < 2) errors.push("Kameti name is required.");
  }
  if (!partial || source.memberLimit !== undefined) {
    if (!Number.isInteger(memberLimit) || memberLimit < 2 || memberLimit > 15) {
      errors.push("Number of members must be between 2 and 15.");
    }
  }
  if (!partial || source.monthlyContributionRupees !== undefined || source.monthlyContributionPaisa !== undefined) {
    try {
      const paisa =
        source.monthlyContributionPaisa !== undefined
          ? Number(source.monthlyContributionPaisa)
          : rupeesToPaisa(source.monthlyContributionRupees);
      if (!Number.isInteger(paisa) || paisa < 10000) {
        errors.push("Monthly contribution must be at least Rs. 100.");
      }
    } catch {
      errors.push("Monthly contribution is invalid.");
    }
  }
  if (!partial || source.startDate !== undefined) {
    if (!source.startDate) errors.push("Start date is required.");
  }
  if (!partial || source.contributionDueDay !== undefined) {
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 28) {
      errors.push("Contribution due day must be between 1 and 28.");
    }
  }
  if (!partial || source.firstPayoutDate !== undefined) {
    if (!source.firstPayoutDate) errors.push("First payout date is required.");
  }
  if (!partial || method !== undefined) {
    if (method && !["manual", "random"].includes(method)) {
      errors.push("Payout order method must be manual or random.");
    }
  }
  return errors;
}

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const actualMemberCount = await Member.countDocuments({ kametiId: kameti._id, status: "active" });
    res.json({
      kameti: serializeKameti(kameti, computeConfigSummary(kameti, actualMemberCount)),
    });
  } catch (err) {
    next(err);
  }
});

router.put("/", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const errors = validateSettings(req.body);
    if (errors.length) throw httpError(400, errors[0]);

    const memberCount = await Member.countDocuments({ kametiId: kameti._id, status: "active" });
    const nextLimit = Number(req.body.memberLimit);
    if (nextLimit < memberCount) {
      throw httpError(400, `Member limit cannot be below the current member count (${memberCount}).`);
    }

    const locked = kameti.status !== "draft";
    const monthlyPaisa =
      req.body.monthlyContributionPaisa !== undefined
        ? Number(req.body.monthlyContributionPaisa)
        : rupeesToPaisa(req.body.monthlyContributionRupees);

    kameti.name = String(req.body.name).trim();
    kameti.description = String(req.body.description || "").trim();

    if (!locked) {
      kameti.memberLimit = nextLimit;
      kameti.monthlyContributionPaisa = monthlyPaisa;
      kameti.startDate = req.body.startDate;
      kameti.contributionDueDay = Number(req.body.contributionDueDay);
      kameti.firstPayoutDate = req.body.firstPayoutDate;
      if (req.body.payoutOrderMethod && req.body.payoutOrderMethod !== kameti.payoutOrderMethod) {
        kameti.payoutOrderMethod = req.body.payoutOrderMethod;
        kameti.randomDrawCompleted = false;
      }
    } else if (
      nextLimit !== kameti.memberLimit ||
      monthlyPaisa !== kameti.monthlyContributionPaisa ||
      req.body.startDate !== kameti.startDate ||
      Number(req.body.contributionDueDay) !== kameti.contributionDueDay ||
      req.body.firstPayoutDate !== kameti.firstPayoutDate
    ) {
      throw httpError(
        400,
        "Schedule fields are locked after the Kameti is activated so completed payments are not rewritten."
      );
    }

    await kameti.save();
    await audit(kameti._id, "update_settings", "Kameti", kameti._id, { locked });
    const actualMemberCount = await Member.countDocuments({ kametiId: kameti._id, status: "active" });
    res.json({ kameti: serializeKameti(kameti, computeConfigSummary(kameti, actualMemberCount)) });
  } catch (err) {
    next(err);
  }
});

router.post("/activate", requireAdmin, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    if (kameti.status === "active") {
      throw httpError(400, "This Kameti is already active.");
    }
    const members = await Member.find({ kametiId: kameti._id, status: "active" });
    if (members.length < 2) {
      throw httpError(400, "Add at least 2 members before activating.");
    }
    if (members.length > kameti.memberLimit) {
      throw httpError(400, "Member count exceeds the configured limit.");
    }
    if (members.some((m) => !m.payoutTurn)) {
      throw httpError(400, "Assign a payout turn to every member, or run the randomized draw.");
    }
    await generateSchedules(kameti);
    kameti.status = "active";
    kameti.activatedAt = new Date().toISOString();
    await kameti.save();
    await audit(kameti._id, "activate", "Kameti", kameti._id, { members: members.length });
    res.json({ kameti: serializeKameti(kameti), message: "Kameti activated and schedules generated." });
  } catch (err) {
    next(err);
  }
});

router.post("/generate-schedules", requireAdmin, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const result = await generateSchedules(kameti);
    await audit(kameti._id, "generate_schedules", "Kameti", kameti._id, result);
    res.json({ message: "Schedules are up to date. Existing payments were left unchanged.", result });
  } catch (err) {
    next(err);
  }
});

router.post("/reset", requireAdmin, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const { Contribution } = await import("../models/Contribution.js");
    const { Payout } = await import("../models/Payout.js");
    const { AuditLog } = await import("../models/AuditLog.js");

    await Promise.all([
      Member.deleteMany({ kametiId: kameti._id }),
      Contribution.deleteMany({ kametiId: kameti._id }),
      Payout.deleteMany({ kametiId: kameti._id }),
      AuditLog.deleteMany({ kametiId: kameti._id }),
    ]);

    kameti.status = "draft";
    kameti.name = "My Kameti Circle";
    kameti.description = "";
    kameti.randomDrawCompleted = false;
    kameti.activatedAt = null;
    await kameti.save();

    res.json({ message: "Kameti has been reset. All members, contributions, and payouts were cleared." });
  } catch (err) {
    next(err);
  }
});

export default router;
