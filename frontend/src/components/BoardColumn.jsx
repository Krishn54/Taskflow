import { useDroppable } from "@dnd-kit/core";

export default function BoardColumn({ id, title, tasks, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg p-4 transition ${
        isOver ? "bg-flow-500/10" : "bg-surface"
      }`}
    >
      <h3 className="mb-4 font-semibold text-ink">
        {title}
      </h3>

      <div className="min-h-[200px] space-y-4">
        {children}
      </div>
    </div>
  );
}