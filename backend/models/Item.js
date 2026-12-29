const mongoose = require("mongoose");

const REPORT_TYPES = ["Lost", "Found"];
const CATEGORIES = [
  "Electronics",
  "ID Card",
  "Books",
  "Bags",
  "Accessories",
  "Other",
];
const ITEM_STATUSES = ["Open", "Claimed", "Returned"];

const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    reportType: {
      type: String,
      required: true,
      enum: REPORT_TYPES,
    },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    reportDate: {
      type: Date,
      required: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    rollNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    contactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    status: {
      type: String,
      required: true,
      enum: ITEM_STATUSES,
      default: "Open",
    },
  },
  { timestamps: true }
);

itemSchema.index({ itemName: "text", description: "text" });

module.exports = {
  Item: mongoose.model("Item", itemSchema),
  REPORT_TYPES,
  CATEGORIES,
  ITEM_STATUSES,
};
