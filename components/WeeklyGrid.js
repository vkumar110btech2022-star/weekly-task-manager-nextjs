"use client";

import { DAYS } from "@/lib/utils";
import TaskCard from "@/components/TaskCard";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function formatHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export default function WeeklyGrid({
  tasks,
  onSlotClick,
  onTaskEdit,
  onTaskDelete,
  onTaskStatus,
  onTaskDrop,
}) {
  const taskMap = tasks.reduce((acc, task) => {
    acc[`${task.day}-${task.hour}`] = task;
    return acc;
  }, {});

  return (
    <div className="weekly-grid-wrap card">
      <div className="weekly-grid">
        <div className="grid-header sticky-cell">Time</div>
        {DAYS.map((day) => (
          <div key={day} className="grid-header">
            {day.slice(0, 3)}
          </div>
        ))}

        {HOURS.map((hour) => (
          <div key={hour} className="grid-row">
            <div className="grid-time sticky-cell">{formatHour(hour)}</div>
            {DAYS.map((day) => {
              const key = `${day}-${hour}`;
              const task = taskMap[key];

              return (
                <div
                  key={key}
                  className={`grid-cell ${task ? "filled" : "empty"}`}
                  onClick={() => !task && onSlotClick(day, hour)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const taskId = event.dataTransfer.getData("text/task-id");
                    if (taskId) {
                      onTaskDrop(taskId, day, hour);
                    }
                  }}
                >
                  {task ? (
                    <TaskCard
                      task={task}
                      onToggleStatus={onTaskStatus}
                      onEdit={onTaskEdit}
                      onDelete={onTaskDelete}
                    />
                  ) : (
                    <span className="slot-add">+</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
