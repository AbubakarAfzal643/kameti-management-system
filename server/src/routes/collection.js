import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { httpError } from "../middleware/errorHandler.js";
import { PaymentCollection } from "../models/PaymentCollection.js";
import { audit, getOrCreateKameti } from "../services/kametiService.js";
import { rupeesToPaisa } from "../utils/money.js";

const router = Router();
const paymentAccounts = new Set(["NayaPay", "SadaPay", "Easypaisa", "JazzCash"]);

function serializeRecord(record) {
  const timestamp = new Date(record.timestamp || record.createdAt);
  return {
    id: String(record._id),
    name: record.name,
    method: record.method,
    amount: record.amountPaisa / 100,
    reference: record.reference || undefined,
    timestamp: timestamp.toISOString(),
    formattedDate: timestamp.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    formattedTime: timestamp.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
}

function parseRecord(input, { allowLegacy = false } = {}) {
  const name = String(input?.name || "").trim();
  const method = String(input?.method || "").trim();
  const amount = Number(input?.amount);
  const reference = String(input?.reference || "").trim();
  const sourceId = String(input?.id || "").trim();

  if (name.length < 2 || name.length > 120) throw httpError(400, "Enter a valid member name.");
  if (allowLegacy && (!sourceId || sourceId.length > 100)) {
    throw httpError(400, "A saved payment is missing its migration identifier.");
  }
  if (!allowLegacy && !paymentAccounts.has(method)) throw httpError(400, "Choose a valid payment account.");
  if (!allowLegacy && (method.length < 1 || method.length > 40)) {
    throw httpError(400, "Choose a valid payment account.");
  }
  if (allowLegacy && (!method || method.length > 40)) throw httpError(400, "A saved payment has an invalid account.");
  if (!Number.isFinite(amount) || amount <= 0) throw httpError(400, "Enter a valid positive amount.");
  if (reference.length > 300) throw httpError(400, "Reference notes must be 300 characters or fewer.");
  const timestamp = input?.timestamp ? new Date(input.timestamp) : new Date();
  if (Number.isNaN(timestamp.getTime())) throw httpError(400, "A saved payment has an invalid date.");

  const amountPaisa = rupeesToPaisa(amount);
  if (!Number.isSafeInteger(amountPaisa) || amountPaisa < 1) {
    throw httpError(400, "Enter a valid positive amount.");
  }

  return {
    sourceId: sourceId || undefined,
    name,
    method,
    amountPaisa,
    reference,
    timestamp,
  };
}

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const records = await PaymentCollection.find({ kametiId: kameti._id }).sort({ timestamp: -1, _id: -1 });
    res.json({ records: records.map(serializeRecord) });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const input = parseRecord(req.body);
    const record = await PaymentCollection.create({ ...input, kametiId: kameti._id });
    await audit(kameti._id, "record_collection_payment", "PaymentCollection", record._id, {
      name: record.name,
      method: record.method,
      amountPaisa: record.amountPaisa,
    });
    res.status(201).json({ record: serializeRecord(record) });
  } catch (err) {
    next(err);
  }
});

router.post("/import", requireAdmin, async (req, res, next) => {
  try {
    if (!Array.isArray(req.body?.records) || req.body.records.length > 1000) {
      throw httpError(400, "Payment import must contain a list of up to 1,000 records.");
    }

    const kameti = await getOrCreateKameti();
    const parsedRecords = req.body.records.map((record) => parseRecord(record, { allowLegacy: true }));
    const operations = parsedRecords
      .filter((record) => record.sourceId)
      .map((record) => ({
        updateOne: {
          filter: { kametiId: kameti._id, sourceId: record.sourceId },
          update: { $setOnInsert: { ...record, kametiId: kameti._id } },
          upsert: true,
        },
      }));

    if (operations.length > 0) await PaymentCollection.bulkWrite(operations, { ordered: true });
    res.json({ imported: operations.length });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const kameti = await getOrCreateKameti();
    const record = await PaymentCollection.findOneAndDelete({
      _id: req.params.id,
      kametiId: kameti._id,
    });
    if (!record) throw httpError(404, "Payment record not found.");
    await audit(kameti._id, "delete_collection_payment", "PaymentCollection", record._id, {
      name: record.name,
      method: record.method,
      amountPaisa: record.amountPaisa,
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
