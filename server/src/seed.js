import "dotenv/config";
import { connectDb } from "./config/db.js";
import { Kameti } from "./models/Kameti.js";
import { Member } from "./models/Member.js";
import { Contribution } from "./models/Contribution.js";
import { Payout } from "./models/Payout.js";
import { AuditLog } from "./models/AuditLog.js";
import { addMonthsISO, todayISO } from "./utils/dates.js";
import { generateSchedules } from "./services/kametiService.js";

const NAMES = [
  ["Ahmed Khan", "03001234501"],
  ["Fatima Malik", "03001234502"],
  ["Hassan Raza", "03001234503"],
  ["Ayesha Siddiqui", "03001234504"],
  ["Usman Ali", "03001234505"],
  ["Zainab Noor", "03001234506"],
  ["Bilal Hussain", "03001234507"],
  ["Maryam Iqbal", "03001234508"],
  ["Omar Farooq", "03001234509"],
  ["Sana Sheikh", "03001234510"],
  ["Imran Qureshi", "03001234511"],
  ["Hina Tariq", "03001234512"],
];

async function seed() {
  await connectDb(process.env.MONGODB_URI);
  await Promise.all([
    Kameti.deleteMany({}),
    Member.deleteMany({}),
    Contribution.deleteMany({}),
    Payout.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const startDate = todayISO().slice(0, 8) + "01";
  const kameti = await Kameti.create({
    name: "Gulshan Savings Circle",
    description: "A 12-member neighbourhood kameti with equal monthly contributions.",
    memberLimit: 12,
    monthlyContributionPaisa: 500000,
    startDate,
    contributionDueDay: 5,
    firstPayoutDate: addMonthsISO(startDate, 0).slice(0, 8) + "10",
    payoutOrderMethod: "manual",
    randomDrawCompleted: false,
    status: "draft",
  });

  const members = await Member.insertMany(
    NAMES.map(([fullName, phone], index) => ({
      kametiId: kameti._id,
      fullName,
      phone,
      memberNumber: index + 1,
      payoutTurn: index + 1,
      dateAdded: startDate,
      status: "active",
    }))
  );

  await generateSchedules(kameti);
  kameti.status = "active";
  kameti.activatedAt = new Date().toISOString();
  await kameti.save();

  const firstInstallment = await Contribution.find({
    kametiId: kameti._id,
    installmentNumber: 1,
  }).sort({ memberId: 1 });

  for (const [index, row] of firstInstallment.entries()) {
    if (index < 8) {
      row.amountPaidPaisa = row.amountDuePaisa;
      row.paymentDate = row.dueDate;
      row.transactionRef = `CASH-${String(index + 1).padStart(3, "0")}`;
      row.status = "paid";
      await row.save();
    } else if (index === 8) {
      row.amountPaidPaisa = 250000;
      row.paymentDate = row.dueDate;
      row.notes = "Partial cash received";
      row.status = "partially_paid";
      await row.save();
    }
  }

  const firstPayout = await Payout.findOne({ kametiId: kameti._id, turnNumber: 1 });
  if (firstPayout && firstPayout.scheduledDate <= todayISO()) {
    firstPayout.status = "completed";
    firstPayout.actualPayoutDate = firstPayout.scheduledDate;
    firstPayout.transactionRef = "PAYOUT-001";
    firstPayout.notes = "Recorded as handed over in cash. Not a bank transfer.";
    await firstPayout.save();
  }

  console.log(`Seeded Kameti "${kameti.name}" with ${members.length} members.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
