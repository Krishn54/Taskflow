import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function TaskCard({
  task,
  workspaceMembers,
  handleStatusChange,
  handleDeleteTask,
  handleEditTask,
}) {
    const {
  attributes,
  listeners,
  setNodeRef,
  transform,
  transition,
} = useSortable({
  id: task._id,
});
const style = {
  transform: CSS.Transform.toString(transform),
  transition,
};

  const [editingTask, setEditingTask] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  
  
  const [editAssignedTo, setEditAssignedTo] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
const [editDueDate, setEditDueDate] = useState("");

  const startEditing = () => {
    setEditingTask(true);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditAssignedTo(task.assignedTo?._id || "");
    setEditPriority(task.priority || "medium");

setEditDueDate(
  task.dueDate
    ? new Date(task.dueDate).toISOString().split("T")[0]
    : ""
);
  };

  const saveEdit = async () => {
    await handleEditTask(
      task._id,
      editTitle,
      editDescription,
      editAssignedTo,
      editPriority,
      editDueDate || null
    );

    setEditingTask(false);
  };

  return (
    <div
  ref={setNodeRef}
  style={style}
  {...attributes}
  {...listeners}
  className="rounded-lg border border-ink/10 bg-white p-5 shadow-card cursor-grab active:cursor-grabbing select-none">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold text-ink">
          {task.title}
        </h3>

        <select
          value={task.status}
          onChange={(e) =>
            handleStatusChange(
              task._id,
              e.target.value
            )
          }
          className="rounded-lg border border-ink/20 bg-white px-3 py-1 text-xs"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">
            In Progress
          </option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      {task.description && (
        <p className="mt-3 text-sm text-ink/60">
          {task.description}
        </p>
      )}

{task.assignedTo ? (
  <p className="mt-2 text-xs text-ink/60">
    Assigned to: {task.assignedTo.name}
  </p>
) : (
  <p className="mt-2 text-xs text-ink/40">
    Unassigned
  </p>
)}
<div className="mt-3 flex items-center justify-between text-xs">
  <span className="rounded-full bg-surface px-3 py-1 font-medium">
    Priority: {task.priority || "medium"}
  </span>

  {task.dueDate && (
    <span className="text-ink/60">
      Due: {new Date(task.dueDate).toLocaleDateString()}
    </span>
  )}
</div>
      {/* Actions */}
      <div className="mt-4 flex gap-3">
        <button
          onClick={startEditing}
          className="text-sm font-semibold text-flow-600"
        >
          Edit
        </button>

        <button
          onClick={() => handleDeleteTask(task._id)}
          className="text-sm font-semibold text-red-500"
        >
          Delete
        </button>
      </div>

      {/* Edit Form */}
      {editingTask && (
        <div className="mt-4 space-y-3 border-t border-ink/10 pt-4">
          <input
            value={editTitle}
            onChange={(e) =>
              setEditTitle(e.target.value)
            }
            className="w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
          />

          <textarea
            value={editDescription}
            onChange={(e) =>
              setEditDescription(e.target.value)
            }
            rows="3"
            className="w-full rounded-lg border border-ink/20 px-3 py-2 text-sm"
          />
 <select
  value={editAssignedTo}
  onChange={(e) => setEditAssignedTo(e.target.value)}
  className="w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm"
>
  <option value="">Unassigned</option>

  {workspaceMembers.map((member) => (
    <option
      key={member.user._id}
      value={member.user._id}
    >
      {member.user.name}
    </option>
  ))}
</select>
<select
  value={editPriority}
  onChange={(e) => setEditPriority(e.target.value)}
  className="w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm"
>
  <option value="low">Low Priority</option>
  <option value="medium">Medium Priority</option>
  <option value="high">High Priority</option>
</select>
<input
  type="date"
  value={editDueDate}
  onChange={(e) => setEditDueDate(e.target.value)}
  className="w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm"
/>
          <div className="flex gap-3">
            <button
              onClick={saveEdit}
              className="rounded-lg bg-flow-500 px-4 py-2 text-sm font-semibold text-white"
            >
              Save
            </button>

            <button
              onClick={() => setEditingTask(false)}
              className="text-sm font-semibold text-ink/60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}