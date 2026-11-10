import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Member } from "../models/Member.js";
import { Contribution } from "../models/Contribution.js";
import { Payout } from "../models/Payout.js";
import { formatPkrFromPaisa } from "../utils/money.js";
import { addMonthsISO, todayISO } from "../utils/dates.js";
import {
  computeConfigSummary,
  contributionStatus,
  getOrCreateKameti,
  refreshContributionStatuses,
  serializeKameti,
  serializeContribution,
  serializePayout,
  serializeMember,
} from "../services/kametiService.js";

const router = Router();

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    await refreshContributionStatuses(kameti._id);
    const members = await Member.find({ kametiId: kameti._id, status: "active" }).sort({ memberNumber: 1 });
    const contributions = await Contribution.find({ kametiId: kameti._id });
    const payouts = await Payout.find({ kametiId: kameti._id }).sort({ turnNumber: 1 });
    const memberById = Object.fromEntries(members.map((m) => [String(m._id), m]));
    const today = todayISO();

    const totalReceived = contributions.reduce((sum, c) => sum + c.amountPaidPaisa, 0);
    const totalDue = contributions.reduce((sum, c) => sum + c.amountDuePaisa, 0);
    const outstanding = Math.max(0, totalDue - totalReceived);

    const currentInstallment =
      contributions
        .filter((c) => c.dueDate >= today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]?.installmentNumber ||
      Math.max(0, ...contributions.map((c) => c.installmentNumber));

    const thisMonth = contributions.filter((c) => c.installmentNumber === currentInstallment);
    const thisMonthPaid = thisMonth.reduce((sum, c) => sum + c.amountPaidPaisa, 0);
    const thisMonthDue = thisMonth.reduce((sum, c) => sum + c.amountDuePaisa, 0);

    const nextPayout = payouts.find((p) => p.status === "scheduled") || null;
    const nextRecipient = nextPayout ? memberById[String(nextPayout.memberId)] : null;
    const payoutDateByMemberId = new Map(
      payouts.map((payout) => [String(payout.memberId), payout.scheduledDate])
    );
    const completedPayoutMemberIds = new Set(
      payouts
        .filter((payout) => payout.status === "completed")
        .map((payout) => String(payout.memberId))
    );

    const upcoming = contributions
      .filter((c) => contributionStatus(c) !== "paid")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 8)
      .map((c) => serializeContribution(c, memberById[String(c.memberId)]));

    const paymentStatus = members.map((member) => {
      const mine = thisMonth.filter((c) => String(c.memberId) === String(member._id));
      const row = mine[0];
      const payoutCompleted = completedPayoutMemberIds.has(String(member._id));
      const currentInstallmentData = row ? serializeContribution(row, member) : null;
      return {
        ...serializeMember(member),
        currentInstallment: currentInstallmentData
          ? {
              ...currentInstallmentData,
              status: payoutCompleted ? "completed" : currentInstallmentData.status,
            }
          : null,
        payoutDate: member.payoutTurn
          ? payoutDateByMemberId.get(String(member._id)) ||
            addMonthsISO(kameti.firstPayoutDate, member.payoutTurn - 1)
          : null,
      };
    });

    res.json({
      kameti: serializeKameti(kameti, computeConfigSummary(kameti, members.length)),
      summary: {
        totalMembers: members.length,
        monthlyContributionPaisa: kameti.monthlyContributionPaisa,
        monthlyContributionLabel: formatPkrFromPaisa(kameti.monthlyContributionPaisa),
        expectedMonthlyCollectionPaisa: kameti.monthlyContributionPaisa * members.length,
        expectedMonthlyCollectionLabel: formatPkrFromPaisa(kameti.monthlyContributionPaisa * members.length),
        totalReceivedThisCyclePaisa: totalReceived,
        totalReceivedThisCycleLabel: formatPkrFromPaisa(totalReceived),
        outstandingPaisa: outstanding,
        outstandingLabel: formatPkrFromPaisa(outstanding),
        nextPayoutRecipient: nextRecipient ? nextRecipient.fullName : "Not scheduled",
        nextPayoutDate: nextPayout?.scheduledDate || null,
        currentInstallment,
        monthlyProgressPercent: thisMonthDue ? Math.round((thisMonthPaid / thisMonthDue) * 100) : 0,
        monthlyCollectedLabel: formatPkrFromPaisa(thisMonthPaid),
        monthlyDueLabel: formatPkrFromPaisa(thisMonthDue),
        cycleProgressPercent: totalDue ? Math.round((totalReceived / totalDue) * 100) : 0,
      },
      upcomingDeadlines: upcoming,
      memberPaymentStatus: paymentStatus,
      payoutPreview: payouts.slice(0, 6).map((p) => serializePayout(p, memberById[String(p.memberId)])),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
