"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import WeeklyGrid from "@/components/WeeklyGrid";
import TaskModal from "@/components/TaskModal";
import { DAYS, getWeekDates } from "@/lib/utils";

function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
  };
}

function getTaskDateThisWeek(task, now = new Date()) {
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

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [slotDraft, setSlotDraft] = useState({ day: "Monday", hour: 9 });
  const modalKey = activeTask?._id || `${slotDraft.day}-${slotDraft.hour}-${modalOpen}`;

  const taskIds = useMemo(() => new Set(tasks.map((task) => task._id)), [tasks]);

  const fetchTasks = useCallback(async () => {
    try {
      setError("");
      const response = await fetch("/api/tasks", {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "Unable to load tasks");
      }

      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  const reusePreviousWeekPlan = async () => {
    try {
      setError("");
      setMessage("");

      const response = await fetch("/api/tasks/reuse", {
        method: "POST",
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "Unable to reuse previous weekly plan");
      }

      setMessage(`${data.message}. Added ${data.created}, skipped ${data.skipped}.`);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const notified = new Set();

    const interval = setInterval(() => {
      if (Notification.permission !== "granted") {
        return;
      }

      const now = new Date();

      tasks.forEach((task) => {
        if (task.status === "completed" || task.status === "missed") {
          return;
        }

        const taskDate = getTaskDateThisWeek(task, now);
        if (!taskDate) {
          return;
        }

        const diffMinutes = (taskDate.getTime() - now.getTime()) / (1000 * 60);
        const key = `${task._id}-${taskDate.toDateString()}`;

        if (diffMinutes <= 10 && diffMinutes > 9 && !notified.has(key)) {
          new Notification("Task reminder", {
            body: `${task.title} starts at ${String(task.hour).padStart(2, "0")}:00 on ${task.day}`,
          });
          notified.add(key);
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [tasks]);

  const openCreateModal = (day, hour) => {
    setActiveTask(null);
    setSlotDraft({ day, hour });
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setActiveTask(task);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const saveTask = async (payload) => {
    try {
      const endpoint = activeTask ? `/api/tasks/${activeTask._id}` : "/api/tasks";
      const method = activeTask ? "PATCH" : "POST";
      const body = activeTask
        ? payload
        : {
            ...payload,
            day: payload.day || slotDraft.day,
            hour: typeof payload.hour === "number" ? payload.hour : slotDraft.hour,
          };

      const response = await fetch(endpoint, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to save task");
      }

      await fetchTasks();
      closeModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTaskStatus = async (task) => {
    try {
      const nextStatus = task.status === "completed" ? "pending" : "completed";
      const response = await fetch(`/api/tasks/${task._id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to update status");
      }

      setTasks((prev) => prev.map((item) => (item._id === task._id ? data.task : item)));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTask = async (task) => {
    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to delete task");
      }

      setTasks((prev) => prev.filter((item) => item._id !== task._id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDropTask = async (taskId, day, hour) => {
    if (!taskIds.has(taskId)) {
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ day, hour }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to move task");
      }

      setTasks((prev) => prev.map((task) => (task._id === taskId ? data.task : task)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Navbar authenticated={true} />
      <main className="dashboard-page">
        <section className="dashboard-top">
          <h1>Weekly Planner</h1>
          <div className="row-actions">
            <button type="button" className="btn btn-secondary" onClick={reusePreviousWeekPlan}>
              Reuse Last Week
            </button>
            <button type="button" className="btn btn-primary" onClick={() => openCreateModal("Monday", 9)}>
              Add Task
            </button>
          </div>
        </section>

        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <section className="empty-state card">
            <h3>No tasks yet</h3>
            <p>Click any empty slot or use Add Task to plan your week.</p>
          </section>
        ) : null}

        <WeeklyGrid
          tasks={tasks}
          onSlotClick={openCreateModal}
          onTaskEdit={openEditModal}
          onTaskDelete={deleteTask}
          onTaskStatus={toggleTaskStatus}
          onTaskDrop={handleDropTask}
        />

        <TaskModal
          key={modalKey}
          isOpen={modalOpen}
          initialTask={activeTask || slotDraft}
          onClose={closeModal}
          onSubmit={saveTask}
        />
      </main>
    </>
  );
}
