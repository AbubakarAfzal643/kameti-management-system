import { Router } from "express";
import { Member } from "../models/Member.js";
import { Contribution } from "../models/Contribution.js";
import { Payout } from "../models/Payout.js";
import { formatPkrFromPaisa } from "../utils/money.js";
import { getOrCreateKameti } from "../services/kametiService.js";

const router = Router();

/**
 * GET /api/public/summary
 * Public, non-sensitive landing page summary endpoint.
 * Fetches high-level metrics directly from MongoDB without requiring auth
 * and without exposing sensitive user information (like phones or payment audit logs).
 */
router.get("/summary", async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const activeMemberCount = await Member.countDocuments({
      kametiId: kameti._id,
      status: "active",
    });

    let cycleProgressPercent = 0;
    let nextPayoutDate = null;
    let currentInstallment = 1;

    if (kameti.status === "active") {
      const contributions = await Contribution.find({ kametiId: kameti._id });
      const totalReceived = contributions.reduce((sum, c) => sum + c.amountPaidPaisa, 0);
      const totalDue = contributions.reduce((sum, c) => sum + c.amountDuePaisa, 0);
      cycleProgressPercent = totalDue > 0 ? Math.round((totalReceived / totalDue) * 100) : 0;

      const nextPayout = await Payout.findOne({ kametiId: kameti._id, status: "scheduled" }).sort({ turnNumber: 1 });
      if (nextPayout) {
        nextPayoutDate = nextPayout.scheduledDate;
        currentInstallment = nextPayout.turnNumber;
      }
    }

    const totalPoolPaisa = kameti.monthlyContributionPaisa * kameti.memberLimit;

    res.json({
      success: true,
      summary: {
        kametiName: kameti.name,
        description: kameti.description,
        status: kameti.status,
        memberLimit: kameti.memberLimit,
        activeMemberCount,
        monthlyContributionPaisa: kameti.monthlyContributionPaisa,
        monthlyContributionLabel: formatPkrFromPaisa(kameti.monthlyContributionPaisa),
        totalPoolPaisa,
        totalPoolLabel: formatPkrFromPaisa(totalPoolPaisa),
        contributionDueDay: kameti.contributionDueDay,
        startDate: kameti.startDate,
        payoutOrderMethod: kameti.payoutOrderMethod,
        cycleProgressPercent,
        nextPayoutDate,
        currentInstallment,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
