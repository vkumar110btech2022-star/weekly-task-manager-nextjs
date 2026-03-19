import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Task from "@/models/Task";
import { getAuthUser } from "@/lib/auth";
import { getWeekDates } from "@/lib/utils";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(request) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorized();
    }

    await connectDB();

    const now = new Date();
    const { monday: currentMonday } = getWeekDates(now);
    const previousWeekAnchor = new Date(currentMonday);
    previousWeekAnchor.setDate(previousWeekAnchor.getDate() - 7);
    const { monday: previousMonday, sunday: previousSunday } = getWeekDates(previousWeekAnchor);

    const previousWeekTasks = await Task.find({
      userId: authUser.userId,
      createdAt: { $gte: previousMonday, $lte: previousSunday },
    })
      .sort({ createdAt: 1 })
      .lean();

    if (!previousWeekTasks.length) {
      return NextResponse.json({
        message: "No tasks found in the previous week",
        created: 0,
        skipped: 0,
      });
    }

    const existingTasks = await Task.find({
      userId: authUser.userId,
    })
      .select("day hour")
      .lean();

    const occupiedSlots = new Set(existingTasks.map((task) => `${task.day}-${task.hour}`));

    const docsToCreate = [];
    let skipped = 0;

    previousWeekTasks.forEach((task) => {
      const slot = `${task.day}-${task.hour}`;
      if (occupiedSlots.has(slot)) {
        skipped += 1;
        return;
      }

      occupiedSlots.add(slot);
      docsToCreate.push({
        title: task.title,
        description: task.description || "",
        day: task.day,
        hour: task.hour,
        status: "pending",
        userId: authUser.userId,
      });
    });

    if (docsToCreate.length) {
      await Task.insertMany(docsToCreate, { ordered: false });
    }

    return NextResponse.json({
      message: "Previous weekly plan reused",
      created: docsToCreate.length,
      skipped,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
