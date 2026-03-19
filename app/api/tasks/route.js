import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { DAYS, checkMissedTasks } from "@/lib/utils";
import { getAuthUser } from "@/lib/auth";
import Task from "@/models/Task";
import { autoGenerateClosedWeeklyReports } from "@/lib/weeklyReport";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function validateTaskPayload(payload) {
  const title = payload?.title?.trim();
  const description = payload?.description?.trim() || "";
  const day = payload?.day;
  const hour = Number(payload?.hour);

  if (!title) {
    return { error: "Task title is required" };
  }

  if (!DAYS.includes(day)) {
    return { error: "Invalid day" };
  }

  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return { error: "Hour must be between 0 and 23" };
  }

  return { title, description, day, hour };
}

export async function GET(request) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorized();
    }

    await connectDB();
    await autoGenerateClosedWeeklyReports(authUser.userId);

    const tasks = await Task.find({ userId: authUser.userId }).sort({ day: 1, hour: 1, createdAt: -1 }).lean();

    const normalizedTasks = checkMissedTasks(tasks);
    const missedTaskIds = normalizedTasks
      .filter((task, index) => task.status === "missed" && tasks[index].status !== "missed")
      .map((task) => task._id);

    if (missedTaskIds.length) {
      await Task.updateMany({ _id: { $in: missedTaskIds }, userId: authUser.userId }, { $set: { status: "missed" } });
    }

    return NextResponse.json({ tasks: normalizedTasks });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorized();
    }

    const payload = await request.json();
    const validated = validateTaskPayload(payload);
    if (validated.error) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    await connectDB();

    const overlap = await Task.findOne({
      userId: authUser.userId,
      day: validated.day,
      hour: validated.hour,
    });

    if (overlap) {
      return NextResponse.json({ error: "A task already exists in this slot" }, { status: 409 });
    }

    const task = await Task.create({
      ...validated,
      userId: authUser.userId,
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json({ error: "A task already exists in this slot" }, { status: 409 });
    }

    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
