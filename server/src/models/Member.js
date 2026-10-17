import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    kametiId: { type: mongoose.Schema.Types.ObjectId, ref: "Kameti", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 20, default: "" },
    memberNumber: { type: Number, required: true, min: 1, max: 15 },
    payoutTurn: { type: Number, default: null, min: 1, max: 15 },
    dateAdded: { type: String, required: true },
    status: { type: String, enum: ["active", "removed"], default: "active" },
  },
  { timestamps: true }
);

memberSchema.index({ kametiId: 1, memberNumber: 1 }, { unique: true });
memberSchema.index(
  { kametiId: 1, payoutTurn: 1 },
  { unique: true, partialFilterExpression: { payoutTurn: { $type: "number" } } }
);

export const Member = mongoose.model("Member", memberSchema);
