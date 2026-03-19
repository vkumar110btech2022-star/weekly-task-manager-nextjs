import mongoose from "mongoose";

const WeeklyReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    weekStart: {
      type: Date,
      required: true,
    },
    weekEnd: {
      type: Date,
      required: true,
    },
    stats: {
      totalTasks: { type: Number, default: 0 },
      completedTasks: { type: Number, default: 0 },
      missedTasks: { type: Number, default: 0 },
      incompleteTasks: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
      productivityScore: { type: Number, default: 0 },
      totalByDay: {
        type: Map,
        of: Number,
        default: {},
      },
      scoreByDay: {
        type: Map,
        of: Number,
        default: {},
      },
      mostProductiveDays: {
        type: [String],
        default: [],
      },
      leastProductiveDays: {
        type: [String],
        default: [],
      },
      mostProductiveDay: { type: String, default: null },
      leastProductiveDay: { type: String, default: null },
      completedByDay: {
        type: Map,
        of: Number,
        default: {},
      },
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

WeeklyReportSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export default mongoose.models.WeeklyReport || mongoose.model("WeeklyReport", WeeklyReportSchema);
