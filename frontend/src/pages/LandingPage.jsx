import { Link } from 'react-router-dom';
import { Kanban, Users, Bell, Clock } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import KanbanPreview from '../components/KanbanPreview.jsx';

const FEATURES = [
  {
    icon: Kanban,
    title: 'Boards that mirror your workflow',
    body: 'Columns for backlog, in progress, and done. Drag a card and its status updates everywhere it appears.',
  },
  {
    icon: Users,
    title: 'Projects, shared',
    body: 'Add teammates to a project, assign tasks, and see who owns what without a status meeting.',
  },
  {
    icon: Clock,
    title: 'Due dates and priority, up front',
    body: 'Every task carries a priority and a deadline, so the board tells you what matters before you open it.',
  },
  {
    icon: Bell,
    title: 'Updates as they happen',
    body: 'Comments, status changes, and mentions arrive in real time, so nobody refreshes to stay current.',
  },
];

const STEPS = [
  {
    title: 'Create a project',
    body: 'Name it, add a description, and invite the people working on it with you.',
  },
  {
    title: 'Break it into tasks',
    body: 'Set a priority, a due date, and labels for each task, then drop it into a column.',
  },
  {
    title: 'Move work forward',
    body: 'Drag tasks across the board, comment inline, and watch the activity timeline fill in.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-16 sm:pt-24 lg:grid-cols-2 lg:items-center lg:gap-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-surface px-3 py-1 font-mono text-xs text-ink/60">
              Built with the MERN stack
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Work, in motion.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg">
              TaskFlow is a project management tool for small teams. Plan
              projects, break them into tasks, and track every card from
              backlog to done.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600"
              >
                Create your first board
              </Link>
              <Link
                to="/login"
                className="text-sm font-semibold text-ink/70 transition hover:text-ink"
              >
                I already have an account →
              </Link>
            </div>
          </div>

          <KanbanPreview />
        </section>

        {/* Features */}
        <section id="features" className="border-t border-ink/5 bg-surface">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="max-w-lg font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Everything a small team needs to ship, nothing it doesn't.
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <div key={title}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-flow-50 text-flow-600">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            How a project moves through TaskFlow
          </h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative pl-0">
                <span className="font-mono text-xs text-flow-600">
                  Step {i + 1}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-ink/5 bg-ink">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
            <h2 className="max-w-md font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Start your first project in under a minute.
            </h2>
            <Link
              to="/register"
              className="shrink-0 rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-flow-600"
            >
              Get started free
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
