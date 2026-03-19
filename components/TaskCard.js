"use client";

export default function TaskCard({ task, onToggleStatus, onEdit, onDelete, draggable = true }) {
  const statusClass = `status-${task.status}`;

  return (
    <article
      className={`task-card ${statusClass}`}
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/task-id", task._id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
      <div className="task-card-head">
        <h4>{task.title}</h4>
        <span className="task-status">{task.status}</span>
      </div>
      {task.description && <p>{task.description}</p>}
      <div className="task-card-actions">
        <button type="button" className="btn-inline" onClick={() => onToggleStatus(task)}>
          {task.status === "completed" ? "Mark Pending" : "Mark Done"}
        </button>
        <button type="button" className="btn-inline" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="btn-inline danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </article>
  );
}
