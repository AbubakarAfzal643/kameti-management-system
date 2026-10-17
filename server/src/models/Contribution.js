import mongoose from "mongoose";

const contributionSchema = new mongoose.Schema(
  {
    kametiId: { type: mongoose.Schema.Types.ObjectId, ref: "Kameti", required: true, index: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true, index: true },
    installmentNumber: { type: Number, required: true, min: 1, max: 15 },
    amountDuePaisa: { type: Number, required: true, min: 0 },
    amountPaidPaisa: { type: Number, required: true, default: 0, min: 0 },
    dueDate: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "overdue", "partially_paid"],
      default: "pending",
    },
    paymentDate: { type: String, default: null },
    transactionRef: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

contributionSchema.index({ kametiId: 1, memberId: 1, installmentNumber: 1 }, { unique: true });

export const Contribution = mongoose.model("Contribution", contributionSchema);
