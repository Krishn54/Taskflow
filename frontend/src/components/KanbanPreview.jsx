import { useEffect, useState } from "react";

const COLUMNS = [
  {
    id: "todo",
    label: "Backlog",
    accent: "bg-slate-500",
  },
  {
    id: "progress",
    label: "In Progress",
    accent: "bg-violet-500",
  },
  {
    id: "done",
    label: "Done",
    accent: "bg-emerald-500",
  },
];

const INITIAL_CARDS = [
  {
    id: "tf-102",
    title: "Design onboarding flow",
    column: "todo",
    tag: "UX",
    priority: "low",
  },
  {
    id: "tf-098",
    title: "Set up JWT refresh",
    column: "progress",
    tag: "API",
    priority: "high",
  },
  {
    id: "tf-091",
    title: "Fix drag-and-drop jitter",
    column: "progress",
    tag: "Bug",
    priority: "medium",
  },
  {
    id: "tf-087",
    title: "Write project schema",
    column: "done",
    tag: "DB",
    priority: "medium",
  },
];

const PRIORITY_DOT = {
  low: "bg-emerald-400",
  medium: "bg-amber-400",
  high: "bg-rose-400",
};

function Card({ card, justMoved }) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-[#171421] p-3 shadow-lg transition-all duration-700 ease-out ${
        justMoved ? "ring-2 ring-violet-500/40" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-slate-500">{card.id}</span>

        <span
          className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[card.priority]}`}
        />
      </div>

      <p className="mt-2 text-sm font-medium leading-snug text-slate-100">
        {card.title}
      </p>

      <span className="mt-3 inline-block rounded-md border border-white/10 bg-white/4 px-2 py-1 font-mono text-[10px] text-slate-400">
        {card.tag}
      </span>
    </div>
  );
}

export default function KanbanPreview() {
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [movedId, setMovedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCards((prev) =>
        prev.map((c) => (c.id === "tf-091" ? { ...c, column: "done" } : c)),
      );

      setMovedId("tf-091");
    }, 1100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#11111B]/90 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:gap-4 sm:p-5"
      aria-hidden="true"
    >
      {COLUMNS.map((col) => (
        <div key={col.id} className="min-w-0">
          <div className="mb-3 flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${col.accent}`} />

            <span className="truncate text-xs font-semibold uppercase tracking-wide text-slate-400">
              {col.label}
            </span>

            <span className="ml-auto font-mono text-[11px] text-slate-500">
              {cards.filter((c) => c.column === col.id).length}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {cards
              .filter((c) => c.column === col.id)
              .map((card) => (
                <Card
                  key={card.id}
                  card={card}
                  justMoved={movedId === card.id}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
