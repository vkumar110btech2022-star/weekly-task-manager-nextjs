import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Task from "@/models/Task";
import { getAuthUser } from "@/lib/auth";
import { DAYS } from "@/lib/utils";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function PATCH(request, { params }) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorized();
    }

    const { id } = await params;
    if (!Task.db.base.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task id" }, { status: 400 });
    }
    const body = await request.json();

    const updates = {};

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json({ error: "Task title cannot be empty" }, { status: 400 });
      }
      updates.title = title;
    }

    if (typeof body.description === "string") {
      updates.description = body.description.trim();
    }

    if (typeof body.day !== "undefined") {
      if (!DAYS.includes(body.day)) {
        return NextResponse.json({ error: "Invalid day" }, { status: 400 });
      }
      updates.day = body.day;
    }

    if (typeof body.hour !== "undefined") {
      const hour = Number(body.hour);
      if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
        return NextResponse.json({ error: "Hour must be between 0 and 23" }, { status: 400 });
      }
      updates.hour = hour;
    }

    if (typeof body.status === "string") {
      if (!["pending", "completed", "missed"].includes(body.status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      updates.status = body.status;
    }

    await connectDB();

    const existingTask = await Task.findOne({ _id: id, userId: authUser.userId });
    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const nextDay = updates.day || existingTask.day;
    const nextHour = typeof updates.hour === "number" ? updates.hour : existingTask.hour;

    const overlap = await Task.findOne({
      _id: { $ne: id },
      userId: authUser.userId,
      day: nextDay,
      hour: nextHour,
    });

    if (overlap) {
      return NextResponse.json({ error: "A task already exists in this slot" }, { status: 409 });
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: updates },
      { new: true }
    );

    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json({ error: "A task already exists in this slot" }, { status: 409 });
    }

    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return unauthorized();
    }

    const { id } = await params;
    if (!Task.db.base.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task id" }, { status: 400 });
    }

    await connectDB();

    const deletedTask = await Task.findOneAndDelete({ _id: id, userId: authUser.userId });

    if (!deletedTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
