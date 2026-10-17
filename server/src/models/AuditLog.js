import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
  kametiId: { type: mongoose.Schema.Types.ObjectId, ref: "Kameti", required: true, index: true },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: String, default: "" },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
});

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
