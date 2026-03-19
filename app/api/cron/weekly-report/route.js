import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getWeekDates } from "@/lib/utils";
import { generateWeeklyReportForWeek } from "@/lib/weeklyReport";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized cron request" }, { status: 401 });
}

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return false;
  }

  const authHeader = request.headers.get("authorization") || "";
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request) {
  try {
    if (!isAuthorized(request)) {
      return unauthorized();
    }

    await connectDB();

    const now = new Date();
    const { monday, sunday } = getWeekDates(now);

    const users = await User.find({}).select("_id").lean();

    let processedUsers = 0;

    for (const user of users) {
      await generateWeeklyReportForWeek(user._id, monday, sunday, now);
      processedUsers += 1;
    }

    return NextResponse.json({
      message: "Weekly reports generated for Sunday last-minute schedule",
      weekStart: monday,
      weekEnd: sunday,
      processedUsers,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
