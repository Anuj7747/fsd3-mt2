const mongoose = require("mongoose");
const { Item, REPORT_TYPES, CATEGORIES, ITEM_STATUSES } = require("../models/Item");

const ITEM_FIELDS = new Set([
  "itemName",
  "description",
  "reportType",
  "category",
  "location",
  "reportDate",
  "studentName",
  "rollNumber",
  "contactEmail",
  "status",
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validateItemPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("A JSON object is required.");
    error.statusCode = 400;
    throw error;
  }

  const unsupportedFields = Object.keys(body).filter((field) => !ITEM_FIELDS.has(field));
  if (unsupportedFields.length > 0) {
    const error = new Error(`Unsupported field(s): ${unsupportedFields.join(", ")}.`);
    error.statusCode = 400;
    throw error;
  }
  if (Object.keys(body).length === 0) {
    const error = new Error("At least one item field is required.");
    error.statusCode = 400;
    throw error;
  }
}

function validateEnumQuery(value, allowed, fieldName) {
  if (value !== undefined && (typeof value !== "string" || !allowed.includes(value))) {
    const error = new Error(`${fieldName} must be one of: ${allowed.join(", ")}.`);
    error.statusCode = 400;
    throw error;
  }
}

function validateItemId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid item ID.");
    error.statusCode = 400;
    throw error;
  }
}

async function listItems(req, res, next) {
  try {
    const { itemName = "", reportType, category, status } = req.query;
    validateEnumQuery(reportType, REPORT_TYPES, "reportType");
    validateEnumQuery(category, CATEGORIES, "category");
    validateEnumQuery(status, ITEM_STATUSES, "status");
    if (typeof itemName !== "string") {
      const error = new Error("itemName search must be a single string.");
      error.statusCode = 400;
      throw error;
    }

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
    const filter = {};

    if (itemName.trim()) {
      if (itemName.length > 120) {
        const error = new Error("itemName search must be 120 characters or fewer.");
        error.statusCode = 400;
        throw error;
      }
      filter.itemName = { $regex: escapeRegex(itemName.trim()), $options: "i" };
    }
    if (reportType) filter.reportType = reportType;
    if (category) filter.category = category;
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Item.find(filter)
        .sort({ reportDate: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Item.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
}

async function createItem(req, res, next) {
  try {
    validateItemPayload(req.body);
    const item = await Item.create(req.body);
    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
}

async function getItem(req, res, next) {
  try {
    validateItemId(req.params.id);
    const item = await Item.findById(req.params.id).lean();
    if (!item) {
      return res.status(404).json({ message: "Report not found." });
    }
    return res.json({ item });
  } catch (error) {
    return next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    validateItemId(req.params.id);
    validateItemPayload(req.body);
    const item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!item) {
      return res.status(404).json({ message: "Report not found." });
    }
    return res.json({ item });
  } catch (error) {
    return next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    validateItemId(req.params.id);
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Report not found." });
    }
    return res.json({ message: "Report deleted." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listItems, createItem, getItem, updateItem, deleteItem };
