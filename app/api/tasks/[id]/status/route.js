import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Task from "@/models/Task";
import { getAuthUser } from "@/lib/auth";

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
    const status = body?.status;

    if (!["pending", "completed", "missed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await connectDB();

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: authUser.userId },
      { $set: { status } },
      { new: true }
    );

    if (!updatedTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ task: updatedTask });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
