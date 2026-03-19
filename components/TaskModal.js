"use client";

import { useState } from "react";
import { DAYS } from "@/lib/utils";

function getInitialState(initialTask) {
  return {
    title: initialTask?.title || "",
    description: initialTask?.description || "",
    day: initialTask?.day || "Monday",
    hour: Number.isInteger(initialTask?.hour) ? initialTask.hour : 9,
  };
}

export default function TaskModal({ isOpen, initialTask, onClose, onSubmit }) {
  const [form, setForm] = useState(() => getInitialState(initialTask));
  const [error, setError] = useState("");

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }

    const hour = Number(form.hour);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
      setError("Hour must be between 0 and 23");
      return;
    }

    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      hour,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h3>{initialTask?._id ? "Edit Task" : "Add Task"}</h3>
        {error && <p className="form-error">{error}</p>}
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Title
            <input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Task title"
              maxLength={200}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              rows={3}
              placeholder="Optional details"
              maxLength={1000}
            />
          </label>

          <div className="form-grid">
            <label>
              Day
              <select value={form.day} onChange={(event) => setForm((prev) => ({ ...prev, day: event.target.value }))}>
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Hour (0-23)
              <input
                type="number"
                min={0}
                max={23}
                value={form.hour}
                onChange={(event) => setForm((prev) => ({ ...prev, hour: event.target.value }))}
              />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
