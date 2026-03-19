import Task from "@/models/Task";
import WeeklyReport from "@/models/WeeklyReport";
import { calculateReportStats, checkMissedTasks, getWeekDates } from "@/lib/utils";

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isBefore(left, right) {
  return left.getTime() < right.getTime();
}

export async function generateWeeklyReportForWeek(userId, weekStart, weekEnd, generatedAt = new Date()) {
  const tasks = await Task.find({
    userId,
    createdAt: { $gte: weekStart, $lte: weekEnd },
  })
    .sort({ createdAt: 1 })
    .lean();

  const normalizedTasks = checkMissedTasks(tasks, weekEnd);
  const missedTaskIds = normalizedTasks
    .filter((task, index) => task.status === "missed" && tasks[index]?.status !== "missed")
    .map((task) => task._id);

  if (missedTaskIds.length) {
    await Task.updateMany({ _id: { $in: missedTaskIds }, userId }, { $set: { status: "missed" } });
  }

  const stats = calculateReportStats(normalizedTasks, weekEnd);

  await WeeklyReport.findOneAndUpdate(
    { userId, weekStart },
    {
      $set: {
        weekStart,
        weekEnd,
        stats,
        generatedAt,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return {
    stats,
    tasks: normalizedTasks,
  };
}

export async function autoGenerateClosedWeeklyReports(userId, now = new Date()) {
  const { monday: currentWeekMonday } = getWeekDates(now);

  const latestStoredReport = await WeeklyReport.findOne({ userId })
    .sort({ weekStart: -1 })
    .select("weekStart")
    .lean();

  let weekCursor = null;

  if (latestStoredReport?.weekStart) {
    weekCursor = addDays(new Date(latestStoredReport.weekStart), 7);
  } else {
    const firstTask = await Task.findOne({ userId }).sort({ createdAt: 1 }).select("createdAt").lean();
    if (!firstTask) {
      return { generated: 0 };
    }
    weekCursor = getWeekDates(new Date(firstTask.createdAt)).monday;
  }

  let generated = 0;

  while (isBefore(weekCursor, currentWeekMonday)) {
    const { monday, sunday } = getWeekDates(weekCursor);

    await generateWeeklyReportForWeek(userId, monday, sunday, new Date());

    generated += 1;
    weekCursor = addDays(monday, 7);
  }

  return { generated };
}
