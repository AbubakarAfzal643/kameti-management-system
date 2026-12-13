import "dotenv/config";
import mongoose from "mongoose";
import { connectDb } from "../config/db.js";
import { AuditLog } from "../models/AuditLog.js";
import { Contribution } from "../models/Contribution.js";
import { Kameti } from "../models/Kameti.js";
import { Member } from "../models/Member.js";
import { PaymentCollection } from "../models/PaymentCollection.js";
import { Payout } from "../models/Payout.js";

const REMOVED_MEMBER = {
  fullName: "Muhammad Hammad - 4",
  phone: "03074428968",
  payoutTurn: 12,
};
const REMOVED_INSTALLMENT = 12;
const REMOVED_PAYMENT_MONTH = "2027-10";
const UPDATED_MEMBER_LIMIT = 11;
const UPDATED_MONTHLY_CONTRIBUTION_PAISA = 2_000_000;
const UPDATED_PAYOUT_PAISA = UPDATED_MEMBER_LIMIT * UPDATED_MONTHLY_CONTRIBUTION_PAISA;
const CYCLE_UPDATE_NOTE =
  "Muhammad Hammad - 4, the member assigned to the last turn, has been removed from this group and the Kameti list. Turns 1-11 remain unchanged. The Kameti duration is now 11 months, with a gross payout of Rs. 220,000 per turn.";

async function connectMigrationDatabase() {
  const sourceUri = process.env.MONGODB_URI;
  const dnsOverrides = process.env.MONGODB_DNS_OVERRIDES;
  if (!dnsOverrides) {
    await connectDb(sourceUri);
    return;
  }

  const overrides = JSON.parse(dnsOverrides);
  const match = sourceUri.match(/^mongodb\+srv:\/\/([^@]+@)?[^/]+(\/.*)$/);
  if (!match) throw new Error("MONGODB_DNS_OVERRIDES requires an mongodb+srv URI.");

  const hostnames = Object.keys(overrides);
  if (hostnames.length === 0) throw new Error("MONGODB_DNS_OVERRIDES must contain at least one hostname.");
  const uri = `mongodb://${match[1] || ""}${hostnames.join(",")}${match[2]}${match[2].includes("?") ? "&" : "?"}tls=true&authSource=admin`;
  const lookup = (hostname, options, callback) => {
    const address = overrides[hostname];
    if (!address) return callback(new Error(`No DNS override configured for ${hostname}.`));
    if (options?.all) return callback(null, [{ address, family: 4 }]);
    callback(null, address, 4);
  };

  await mongoose.connect(uri, {
    lookup,
    serverSelectionTimeoutMS: 30_000,
  });
}

async function migrate() {
  await connectMigrationDatabase();
  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const kameti = await Kameti.findOne().sort({ createdAt: 1 }).session(session);
      if (!kameti) throw new Error("No Kameti exists; no records were changed.");

      const members = await Member.find({ kametiId: kameti._id, status: "active" }).session(session);
      const targets = members.filter(
        (member) =>
          member.fullName === REMOVED_MEMBER.fullName &&
          member.phone === REMOVED_MEMBER.phone
      );
      if (targets.length > 1) {
        throw new Error(
          `Expected at most one active member matching the supplied name and phone; found ${targets.length}. No records were changed.`
        );
      }

      const turns = members.map((member) => member.payoutTurn).sort((a, b) => a - b);
      const alreadyUpdated =
        members.length === UPDATED_MEMBER_LIMIT &&
        kameti.memberLimit === UPDATED_MEMBER_LIMIT &&
        turns.every((turn, index) => turn === index + 1);
      const awaitingUpdate =
        members.length === 11 &&
        kameti.memberLimit === 12 &&
        turns.every((turn, index) => turn === index + 1);
      if (!alreadyUpdated && !awaitingUpdate) {
        throw new Error("The current roster is not the expected 11-turn Kameti state. No records were changed.");
      }

      const target = targets[0] || null;
      const paidOtherTwelfthInstallments = await Contribution.countDocuments({
        kametiId: kameti._id,
        installmentNumber: REMOVED_INSTALLMENT,
        ...(target ? { memberId: { $ne: target._id } } : {}),
        amountPaidPaisa: { $gt: 0 },
      }).session(session);
      if (paidOtherTwelfthInstallments > 0) {
        throw new Error(
          "Other members have recorded payments for installment 12. Resolve those records before shortening the cycle; no records were changed."
        );
      }

      const otherRemovedMonthPayments = await PaymentCollection.countDocuments({
        kametiId: kameti._id,
        month: REMOVED_PAYMENT_MONTH,
        ...(target ? { memberId: { $ne: target._id } } : {}),
        name: { $ne: REMOVED_MEMBER.fullName },
      }).session(session);
      if (otherRemovedMonthPayments > 0) {
        throw new Error(
          `Other members have recorded ${REMOVED_PAYMENT_MONTH} payments. Resolve those records before shortening the cycle; no records were changed.`
        );
      }

      const turnTwelvePayouts = await Payout.find({
        kametiId: kameti._id,
        turnNumber: REMOVED_MEMBER.payoutTurn,
      }).select("_id memberId").session(session);
      if (target && turnTwelvePayouts.some((payout) => !payout.memberId.equals(target._id))) {
        throw new Error("A Turn 12 payout is assigned to a different member. No records were changed.");
      }

      const targetContributions = target
        ? await Contribution.find({ kametiId: kameti._id, memberId: target._id }).select("_id").session(session)
        : [];
      const targetPayouts = target
        ? await Payout.find({
            kametiId: kameti._id,
            $or: [{ memberId: target._id }, { turnNumber: REMOVED_MEMBER.payoutTurn }],
          }).select("_id").session(session)
        : [];
      const targetPayments = target
        ? await PaymentCollection.find({
            kametiId: kameti._id,
            $or: [{ memberId: target._id }, { name: REMOVED_MEMBER.fullName }],
          }).select("_id").session(session)
        : [];
      const auditEntityIds = [
        ...(target ? [String(target._id)] : []),
        ...targetContributions.map((record) => String(record._id)),
        ...targetPayouts.map((record) => String(record._id)),
        ...targetPayments.map((record) => String(record._id)),
      ];

      const deletedInstallments = await Contribution.deleteMany(
        { kametiId: kameti._id, installmentNumber: REMOVED_INSTALLMENT },
        { session }
      );
      if (target) {
        await Contribution.deleteMany({ kametiId: kameti._id, memberId: target._id }, { session });
        await Payout.deleteMany(
          {
            kametiId: kameti._id,
            $or: [{ memberId: target._id }, { turnNumber: REMOVED_MEMBER.payoutTurn }],
          },
          { session }
        );
        await PaymentCollection.deleteMany(
          {
            kametiId: kameti._id,
            $or: [{ memberId: target._id }, { name: REMOVED_MEMBER.fullName }],
          },
          { session }
        );
        await Member.deleteOne({ _id: target._id, kametiId: kameti._id }, { session });
      }
      await AuditLog.deleteMany(
        {
          kametiId: kameti._id,
          $or: [
            { entityId: { $in: auditEntityIds } },
            { "details.fullName": REMOVED_MEMBER.fullName },
            { "details.name": REMOVED_MEMBER.fullName },
          ],
        },
        { session }
      );

      const updatedPayouts = await Payout.updateMany(
        { kametiId: kameti._id, turnNumber: { $lte: UPDATED_MEMBER_LIMIT } },
        { $set: { expectedAmountPaisa: UPDATED_PAYOUT_PAISA } },
        { session }
      );
      kameti.memberLimit = UPDATED_MEMBER_LIMIT;
      kameti.monthlyContributionPaisa = UPDATED_MONTHLY_CONTRIBUTION_PAISA;
      kameti.cycleUpdateNote = CYCLE_UPDATE_NOTE;
      await kameti.save({ session });

      const remainingMembers = await Member.find({
        kametiId: kameti._id,
        status: "active",
      }).session(session);
      const remainingTurns = remainingMembers.map((member) => member.payoutTurn).sort((a, b) => a - b);
      if (
        remainingMembers.length !== UPDATED_MEMBER_LIMIT ||
        remainingTurns.some((turn, index) => turn !== index + 1)
      ) {
        throw new Error("Post-update roster validation failed; the transaction was rolled back.");
      }

      result = {
        removedMember: target ? REMOVED_MEMBER.fullName : "already removed",
        remainingMembers: remainingMembers.length,
        durationMonths: UPDATED_MEMBER_LIMIT,
        monthlyContributionRupees: UPDATED_MONTHLY_CONTRIBUTION_PAISA / 100,
        grossPayoutRupees: UPDATED_PAYOUT_PAISA / 100,
        deletedTwelfthInstallments: deletedInstallments.deletedCount,
        updatedScheduledPayouts: updatedPayouts.modifiedCount,
      };
    });
  } finally {
    await session.endSession();
    await mongoose.disconnect();
  }

  console.log("Kameti update completed:", JSON.stringify(result));
}

migrate().catch((error) => {
  console.error("Kameti update failed:", error.message);
  process.exitCode = 1;
});
