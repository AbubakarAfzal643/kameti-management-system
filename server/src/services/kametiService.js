import { Kameti } from "../models/Kameti.js";
import { Member } from "../models/Member.js";
import { Contribution } from "../models/Contribution.js";
import { Payout } from "../models/Payout.js";
import { AuditLog } from "../models/AuditLog.js";
import { addMonthsISO, dateWithDayISO, todayISO } from "../utils/dates.js";
import { formatPkrFromPaisa } from "../utils/money.js";
import { httpError } from "../middleware/errorHandler.js";

export const DEFAULT_KAMETI = {
  name: "Family Kameti",
  description: "",
  memberLimit: 12,
  monthlyContributionPaisa: 500000,
  startDate: "2026-11-01",
  contributionDueDay: 5,
  firstPayoutDate: "2026-11-10",
  payoutOrderMethod: "manual",
  randomDrawCompleted: false,
  status: "draft",
  activatedAt: null,
};

export async function getOrCreateKameti() {
  let kameti = await Kameti.findOne().sort({ createdAt: 1 });
  if (!kameti) {
    kameti = await Kameti.create(DEFAULT_KAMETI);
  } else if (kameti.status === "draft" && kameti.firstPayoutDate !== "2026-11-10") {
    kameti.firstPayoutDate = "2026-11-10";
    await kameti.save();
  }
  return kameti;
}

export async function audit(kametiId, action, entityType, entityId, details = {}) {
  await AuditLog.create({ kametiId, action, entityType, entityId: String(entityId || ""), details });
}

export function contributionStatus(doc, today = todayISO()) {
  if (doc.amountPaidPaisa >= doc.amountDuePaisa && doc.amountDuePaisa > 0) return "paid";
  if (doc.amountPaidPaisa > 0 && doc.amountPaidPaisa < doc.amountDuePaisa) {
    return doc.dueDate < today ? "overdue" : "partially_paid";
  }
  if (doc.dueDate < today) return "overdue";
  return "pending";
}

export async function refreshContributionStatuses(kametiId) {
  const docs = await Contribution.find({ kametiId });
  const today = todayISO();
  await Promise.all(
    docs.map(async (doc) => {
      const next = contributionStatus(doc, today);
      if (doc.status !== next) {
        doc.status = next;
        await doc.save();
      }
    })
  );
}

export function serializeKameti(kameti, extras = {}) {
  return {
    id: kameti._id,
    name: kameti.name,
    description: kameti.description,
    cycleUpdateNote: kameti.cycleUpdateNote,
    memberLimit: kameti.memberLimit,
    monthlyContributionPaisa: kameti.monthlyContributionPaisa,
    monthlyContributionRupees: Math.trunc(kameti.monthlyContributionPaisa / 100),
    monthlyContributionLabel: formatPkrFromPaisa(kameti.monthlyContributionPaisa),
    startDate: kameti.startDate,
    contributionDueDay: kameti.contributionDueDay,
    firstPayoutDate: kameti.firstPayoutDate,
    payoutOrderMethod: kameti.payoutOrderMethod,
    randomDrawCompleted: kameti.randomDrawCompleted,
    status: kameti.status,
    activatedAt: kameti.activatedAt,
    ...extras,
  };
}

export function serializeMember(member) {
  return {
    id: member._id,
    fullName: member.fullName,
    phone: member.phone,
    memberNumber: member.memberNumber,
    payoutTurn: member.payoutTurn,
    dateAdded: member.dateAdded,
    status: member.status,
  };
}

export function serializeContribution(doc, member) {
  return {
    id: doc._id,
    memberId: doc.memberId,
    memberName: member?.fullName || "",
    memberNumber: member?.memberNumber ?? null,
    installmentNumber: doc.installmentNumber,
    amountDuePaisa: doc.amountDuePaisa,
    amountPaidPaisa: doc.amountPaidPaisa,
    amountDueLabel: formatPkrFromPaisa(doc.amountDuePaisa),
    amountPaidLabel: formatPkrFromPaisa(doc.amountPaidPaisa),
    outstandingPaisa: Math.max(0, doc.amountDuePaisa - doc.amountPaidPaisa),
    outstandingLabel: formatPkrFromPaisa(Math.max(0, doc.amountDuePaisa - doc.amountPaidPaisa)),
    dueDate: doc.dueDate,
    status: contributionStatus(doc),
    paymentDate: doc.paymentDate,
    transactionRef: doc.transactionRef,
    notes: doc.notes,
  };
}

export function serializePayout(doc, member) {
  return {
    id: doc._id,
    memberId: doc.memberId,
    memberName: member?.fullName || "",
    memberPhone: member?.phone || "",
    memberNumber: member?.memberNumber ?? null,
    turnNumber: doc.turnNumber,
    scheduledDate: doc.scheduledDate,
    expectedAmountPaisa: doc.expectedAmountPaisa,
    expectedAmountLabel: formatPkrFromPaisa(doc.expectedAmountPaisa),
    status: doc.status,
    actualPayoutDate: doc.actualPayoutDate,
    transactionRef: doc.transactionRef,
    notes: doc.notes,
  };
}

export function computeConfigSummary(kameti, actualMemberCount) {
  const members = kameti.memberLimit;
  const monthly = kameti.monthlyContributionPaisa;
  const expectedMonthly = monthly * members;
  const totalScheduled = expectedMonthly * members;
  const grossPayout = expectedMonthly;
  const completionDate = addMonthsISO(kameti.firstPayoutDate, Math.max(members - 1, 0));
  return {
    totalMembers: members,
    durationMonths: members,
    actualMemberCount,
    monthlyContributionLabel: formatPkrFromPaisa(monthly),
    expectedMonthlyCollectionPaisa: expectedMonthly,
    expectedMonthlyCollectionLabel: formatPkrFromPaisa(expectedMonthly),
    totalScheduledContributionsPaisa: totalScheduled,
    totalScheduledContributionsLabel: formatPkrFromPaisa(totalScheduled),
    expectedGrossPayoutPaisa: grossPayout,
    expectedGrossPayoutLabel: formatPkrFromPaisa(grossPayout),
    estimatedCycleCompletionDate: completionDate,
    collectionAssumption:
      "Expected monthly collection assumes every member pays the full monthly contribution on time.",
  };
}

export async function generateSchedules(kameti, { forceMissingOnly = true } = {}) {
  const members = await Member.find({ kametiId: kameti._id, status: "active" }).sort({ payoutTurn: 1 });
  if (members.length === 0) {
    throw httpError(400, "Add members before generating schedules.");
  }
  if (members.some((m) => !m.payoutTurn)) {
    throw httpError(400, "Every member needs a payout turn before schedules can be generated.");
  }

  const cycleLength = members.length;
  const expectedPayout = kameti.monthlyContributionPaisa * cycleLength;

  for (const member of members) {
    for (let i = 1; i <= cycleLength; i += 1) {
      const monthAnchor = addMonthsISO(kameti.startDate, i - 1);
      const dueDate = dateWithDayISO(monthAnchor, kameti.contributionDueDay);
      const existing = await Contribution.findOne({
        kametiId: kameti._id,
        memberId: member._id,
        installmentNumber: i,
      });
      if (existing) {
        if (!forceMissingOnly && existing.amountPaidPaisa === 0 && existing.status !== "paid") {
          existing.amountDuePaisa = kameti.monthlyContributionPaisa;
          existing.dueDate = dueDate;
          existing.status = contributionStatus(existing);
          await existing.save();
        }
        continue;
      }
      await Contribution.create({
        kametiId: kameti._id,
        memberId: member._id,
        installmentNumber: i,
        amountDuePaisa: kameti.monthlyContributionPaisa,
        amountPaidPaisa: 0,
        dueDate,
        status: contributionStatus({
          amountDuePaisa: kameti.monthlyContributionPaisa,
          amountPaidPaisa: 0,
          dueDate,
        }),
      });
    }
  }

  for (const member of members) {
    const scheduledDate = addMonthsISO(kameti.firstPayoutDate, member.payoutTurn - 1);
    const existing = await Payout.findOne({ kametiId: kameti._id, turnNumber: member.payoutTurn });
    if (existing) {
      if (existing.status !== "completed") {
        existing.memberId = member._id;
        existing.scheduledDate = scheduledDate;
        existing.expectedAmountPaisa = expectedPayout;
        await existing.save();
      }
      continue;
    }
    await Payout.create({
      kametiId: kameti._id,
      memberId: member._id,
      turnNumber: member.payoutTurn,
      scheduledDate,
      expectedAmountPaisa: expectedPayout,
      status: "scheduled",
    });
  }

  return { contributions: await Contribution.countDocuments({ kametiId: kameti._id }), payouts: cycleLength };
}

export async function memberStats(kametiId, memberId) {
  const contributions = await Contribution.find({ kametiId, memberId });
  const paid = contributions.filter((c) => contributionStatus(c) === "paid").length;
  const outstandingPaisa = contributions.reduce(
    (sum, c) => sum + Math.max(0, c.amountDuePaisa - c.amountPaidPaisa),
    0
  );
  const payout = await Payout.findOne({ kametiId, memberId });
  return {
    installments: contributions.length,
    paidInstallments: paid,
    outstandingPaisa,
    outstandingLabel: formatPkrFromPaisa(outstandingPaisa),
    payoutStatus: payout?.status || "unassigned",
    payoutTurn: payout?.turnNumber || null,
  };
}
