import "dotenv/config";
import { connectDb } from "./config/db.js";
import { Kameti } from "./models/Kameti.js";
import { Member } from "./models/Member.js";
import { Contribution } from "./models/Contribution.js";
import { Payout } from "./models/Payout.js";
import { AuditLog } from "./models/AuditLog.js";
import { todayISO } from "./utils/dates.js";

async function reset() {
  console.log("Connecting to MongoDB Atlas...");
  await connectDb(process.env.MONGODB_URI);
  console.log("Connected! Clearing all collections...");

  await Promise.all([
    Member.deleteMany({}),
    Contribution.deleteMany({}),
    Payout.deleteMany({}),
    AuditLog.deleteMany({}),
    Kameti.deleteMany({}),
  ]);

  const startDate = todayISO();
  const kameti = await Kameti.create({
    name: "My Kameti Circle",
    description: "Personal Kameti circle for monthly contributions and payouts.",
    memberLimit: 12,
    monthlyContributionPaisa: 500000,
    startDate,
    contributionDueDay: 5,
    firstPayoutDate: startDate,
    payoutOrderMethod: "manual",
    randomDrawCompleted: false,
    status: "draft",
  });

  console.log(`Successfully reset! Created fresh draft Kameti "${kameti.name}" with 0 members.`);
  process.exit(0);
}

reset().catch((err) => {
  console.error("Error resetting database:", err.message);
  process.exit(1);
});
