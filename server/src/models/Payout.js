import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema(
  {
    kametiId: { type: mongoose.Schema.Types.ObjectId, ref: "Kameti", required: true, index: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    turnNumber: { type: Number, required: true, min: 1, max: 15 },
    scheduledDate: { type: String, required: true },
    expectedAmountPaisa: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["scheduled", "completed"], default: "scheduled" },
    actualPayoutDate: { type: String, default: null },
    transactionRef: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

payoutSchema.index({ kametiId: 1, turnNumber: 1 }, { unique: true });

export const Payout = mongoose.model("Payout", payoutSchema);
