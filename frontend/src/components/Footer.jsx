export default function Footer() {
  return (
    <footer className="border-t border-ink/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink/50 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-flow-500 font-display text-[10px] font-bold text-white">
            T
          </span>
          <span>TaskFlow — built as a portfolio project.</span>
        </div>
        <p className="font-mono text-xs text-ink/30">v0.1.0 · MERN stack</p>
      </div>
    </footer>
  );
}
