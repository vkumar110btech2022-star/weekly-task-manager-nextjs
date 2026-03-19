export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function getWeekDates(referenceDate = new Date()) {
  const date = new Date(referenceDate);
  const day = date.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

function getTaskDateForCurrentWeek(task, now = new Date()) {
  const { monday } = getWeekDates(now);
  const dayIndex = DAYS.indexOf(task.day);
  if (dayIndex < 0) {
    return null;
  }

  const taskDate = new Date(monday);
  taskDate.setDate(monday.getDate() + dayIndex);
  taskDate.setHours(task.hour, 0, 0, 0);
  return taskDate;
}

function getMondayBasedDayIndex(date = new Date()) {
  const jsDay = date.getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function checkMissedTasks(tasks, now = new Date()) {
  return tasks.map((task) => {
    if (task.status === "completed") {
      return task;
    }

    const taskDate = getTaskDateForCurrentWeek(task, now);
    if (!taskDate) {
      return task;
    }

    if (now > taskDate) {
      return { ...task, status: "missed" };
    }

    return task;
  });
}

export function calculateReportStats(tasks, asOfDate = new Date()) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const missedTasks = tasks.filter((task) => task.status === "missed").length;
  const incompleteTasks = totalTasks - completedTasks;
  const completionRate = totalTasks ? Number(((completedTasks / totalTasks) * 100).toFixed(2)) : 0;
  const productivityScore = completionRate;

  const totalByDay = DAYS.reduce((acc, day) => {
    acc[day] = 0;
    return acc;
  }, {});

  const completedByDay = DAYS.reduce((acc, day) => {
    acc[day] = 0;
    return acc;
  }, {});

  tasks.forEach((task) => {
    if (task.day in totalByDay) {
      totalByDay[task.day] += 1;
    }

    if (task.status === "completed" && task.day in completedByDay) {
      completedByDay[task.day] += 1;
    }
  });

  const scoreByDay = DAYS.reduce((acc, day) => {
    const total = totalByDay[day] || 0;
    const completed = completedByDay[day] || 0;
    acc[day] = total === 0 ? 0 : Number((completed / total).toFixed(4));
    return acc;
  }, {});

  const lastIncludedDayIndex = Math.max(0, Math.min(6, getMondayBasedDayIndex(asOfDate)));
  const dayEntries = Object.entries(scoreByDay).slice(0, lastIncludedDayIndex + 1);
  const scores = dayEntries.map(([, score]) => score);
  const maxScore = scores.length ? Math.max(...scores) : null;
  const minScore = scores.length ? Math.min(...scores) : null;

  const mostProductiveDays =
    maxScore === null ? [] : dayEntries.filter(([, score]) => score === maxScore).map(([day]) => day);
  const leastProductiveDays =
    minScore === null ? [] : dayEntries.filter(([, score]) => score === minScore).map(([day]) => day);

  const mostProductiveDay = mostProductiveDays.length ? mostProductiveDays.join(", ") : null;
  const leastProductiveDay = leastProductiveDays.length ? leastProductiveDays.join(", ") : null;

  return {
    totalTasks,
    completedTasks,
    missedTasks,
    incompleteTasks,
    completionRate,
    productivityScore,
    totalByDay,
    scoreByDay,
    mostProductiveDays,
    leastProductiveDays,
    mostProductiveDay,
    leastProductiveDay,
    completedByDay,
  };
}
