import mongoose from "mongoose";

const kametiSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    cycleUpdateNote: { type: String, trim: true, default: "" },
    memberLimit: { type: Number, required: true, min: 2, max: 15, default: 12 },
    monthlyContributionPaisa: { type: Number, required: true, min: 10000 },
    startDate: { type: String, required: true },
    contributionDueDay: { type: Number, required: true, min: 1, max: 28 },
    firstPayoutDate: { type: String, required: true },
    payoutOrderMethod: {
      type: String,
      enum: ["manual", "random"],
      default: "manual",
    },
    randomDrawCompleted: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "active", "completed"],
      default: "draft",
    },
    activatedAt: { type: String, default: null },
  },
  { timestamps: true }
);

export const Kameti = mongoose.model("Kameti", kametiSchema);
