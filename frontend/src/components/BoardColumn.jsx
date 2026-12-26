
import { useDroppable } from "@dnd-kit/core";
import { Layers3 } from "lucide-react";

export default function BoardColumn({
  id,
  title,
  tasks = [],
  children,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      type: "column",
      status: id,
    },
  });

  const columnStyles = {
    todo: {
      dot: "bg-slate-400",
      border: "border-slate-500/20",
      text: "text-slate-300",
    },
    "in-progress": {
      dot: "bg-violet-400",
      border: "border-violet-500/20",
      text: "text-violet-300",
    },
    review: {
      dot: "bg-amber-400",
      border: "border-amber-500/20",
      text: "text-amber-300",
    },
    done: {
      dot: "bg-emerald-400",
      border: "border-emerald-500/20",
      text: "text-emerald-300",
    },
  };

  const style = columnStyles[id] || columnStyles.todo;
  const taskCount = tasks.length;

  return (
    <div
      ref={setNodeRef}
      className={`min-w-0 rounded-2xl border p-4 transition-all duration-200 ${
        isOver
          ? "border-violet-500/50 bg-violet-500/10 shadow-lg shadow-violet-950/20"
          : `border-white/10 bg-[#11111B] ${style.border}`
      }`}
    >
      {/* Column Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
          />

          <h3 className="truncate text-sm font-semibold text-slate-200">
            {title}
          </h3>
        </div>

        <span
          className={`flex h-6 min-w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 px-2 text-xs font-medium ${style.text}`}
        >
          {taskCount}
        </span>
      </div>

      {/* Droppable Task Area */}
      <div
        className={`min-h-50 space-y-4 rounded-xl p-1 transition-colors ${
          isOver ? "bg-violet-500/5" : ""
        }`}
      >
        {taskCount === 0 && (
          <div
            className={`flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed transition-colors ${
              isOver
                ? "border-violet-400/50 bg-violet-500/10"
                : "border-white/10 bg-white/2"
            }`}
          >
            <Layers3
              size={22}
              className="mb-2 text-slate-600"
            />

            <p className="text-xs font-medium text-slate-500">
              No tasks yet
            </p>

            <p className="mt-1 text-[11px] text-slate-600">
              Drop a task here
            </p>
          </div>
        )}

        {/* Always keep SortableContext mounted */}
        {children}
      </div>
    </div>
  );
}
