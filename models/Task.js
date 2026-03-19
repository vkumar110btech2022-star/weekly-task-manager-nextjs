import mongoose from "mongoose";
import { DAYS } from "@/lib/utils";

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "missed"],
      default: "pending",
    },
    day: {
      type: String,
      enum: DAYS,
      required: true,
    },
    hour: {
      type: Number,
      min: 0,
      max: 23,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

TaskSchema.index({ userId: 1, day: 1, hour: 1 }, { unique: true });

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);
