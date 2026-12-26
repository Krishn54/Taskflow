
export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#09090F]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm sm:flex-row sm:px-8">

        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 font-display text-xs font-bold text-white">
            T
          </span>

          <span className="text-slate-400">
            TaskFlow — built as a portfolio project.
          </span>
        </div>

        <p className="font-mono text-xs text-slate-600">
          v0.1.0 · MERN stack
        </p>

      </div>
    </footer>
  );
}
