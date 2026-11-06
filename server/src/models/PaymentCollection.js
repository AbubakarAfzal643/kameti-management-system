import mongoose from "mongoose";

const paymentCollectionSchema = new mongoose.Schema(
  {
    kametiId: { type: mongoose.Schema.Types.ObjectId, ref: "Kameti", required: true, index: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: "Member" },
    month: { type: String, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    sourceId: { type: String, trim: true, maxlength: 100 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    method: { type: String, required: true, trim: true, maxlength: 40 },
    amountPaisa: { type: Number, required: true, min: 1 },
    reference: { type: String, trim: true, maxlength: 300, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

paymentCollectionSchema.index(
  { kametiId: 1, memberId: 1, month: 1 },
  {
    unique: true,
    partialFilterExpression: {
      memberId: { $type: "objectId" },
      month: { $type: "string" },
    },
  }
);

paymentCollectionSchema.index(
  { kametiId: 1, sourceId: 1 },
  { unique: true, partialFilterExpression: { sourceId: { $type: "string" } } }
);

export const PaymentCollection = mongoose.model("PaymentCollection", paymentCollectionSchema);
