
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CalendarDays,
  UserRound,
  Pencil,
  Trash2,
  GripVertical,
  X,
  Check,
} from "lucide-react";
import TaskComments from "./TaskComments";
export default function TaskCard({
  task,
  workspaceMembers = [],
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
  const [saving, setSaving] = useState(false);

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
    if (!editTitle.trim() || saving) return;

    try {
      setSaving(true);

      await handleEditTask(
        task._id,
        editTitle.trim(),
        editDescription,
        editAssignedTo,
        editPriority,
        editDueDate || null
      );

      setEditingTask(false);
    } catch (error) {
      console.error("Unable to update task:", error);
    } finally {
      setSaving(false);
    }
  };

  const priorityStyles = {
    low: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    medium: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    high: "border-rose-500/20 bg-rose-500/10 text-rose-400",
    urgent: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  const currentPriority =
    priorityStyles[task.priority] || priorityStyles.medium;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="group select-none rounded-xl border border-white/10 bg-[#171421] p-4 shadow-lg shadow-black/10 transition-colors hover:border-violet-500/30"
    >
      {/* Task Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <button
            type="button"
            {...listeners}
            aria-label="Drag task"
            className="mt-0.5 shrink-0 touch-none cursor-grab text-slate-600 transition hover:text-slate-300 active:cursor-grabbing"
          >
            <GripVertical size={17} />
          </button>

          <h3 className="wrap-break-word text-sm font-semibold leading-5 text-slate-100">
            {task.title}
          </h3>
        </div>

        <span className="shrink-0 rounded-md border border-white/10 bg-white/4 px-2 py-1 font-mono text-[10px] text-slate-500">
          TASK
        </span>
      </div>

      {/* Description */}
      {task.description && (
        <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-400">
          {task.description}
        </p>
      )}

      {/* Status */}
      <div className="mt-4">
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-slate-500">
          Status
        </label>

        <select
          value={task.status}
          onChange={(e) =>
            handleStatusChange(task._id, e.target.value)
          }
          onPointerDown={(e) => e.stopPropagation()}
          className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs font-medium text-slate-300 outline-none transition focus:border-violet-500"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Assignment */}
      <div className="mt-4 flex items-center gap-2 text-xs">
        <UserRound size={14} className="shrink-0 text-violet-400" />

        {task.assignedTo ? (
          <span className="truncate text-slate-300">
            {task.assignedTo.name}
          </span>
        ) : (
          <span className="text-slate-500">Unassigned</span>
        )}
      </div>

      {/* Priority and Due Date */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${currentPriority}`}
        >
          {task.priority || "medium"} priority
        </span>

        {task.dueDate && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <CalendarDays size={13} />
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-4 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={startEditing}
          onPointerDown={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 transition hover:text-violet-300"
        >
          <Pencil size={13} />
          Edit
        </button>

        <button
          type="button"
          onClick={() => handleDeleteTask(task._id)}
          onPointerDown={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 transition hover:text-rose-300"
        >
          <Trash2 size={13} />
          Delete
        </button>
      </div>

      {/* Edit Form */}
      {editingTask && (
        <div
          className="mt-4 space-y-3 border-t border-white/10 pt-4"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <h4 className="text-sm font-semibold text-white">
            Edit Task
          </h4>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Title
            </label>

            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Description
            </label>

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows="3"
              className="w-full resize-y rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Assign to
            </label>

            <select
              value={editAssignedTo}
              onChange={(e) => setEditAssignedTo(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-violet-500"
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
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Priority
            </label>

            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-violet-500"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent Priority</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Due date
            </label>

            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-violet-500"
            />
          </div>

          {/* Edit Actions */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={saveEdit}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={14} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => setEditingTask(false)}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <X size={14} />
              Cancel
            </button>
          </div>
        </div>
      )}
      {/* Comments */}
<TaskComments taskId={task._id} />
    </div>
  );
}
