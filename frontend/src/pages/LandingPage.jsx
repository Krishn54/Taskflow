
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
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">

        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-[#09090F]">
          <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

          <div className="relative mx-auto grid max-w-7xl gap-14 px-6 pb-24 pt-20 sm:px-8 sm:pt-28 lg:grid-cols-2 lg:items-center lg:gap-16">

            {/* Hero content */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-medium tracking-wide text-violet-300">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                PROJECT MANAGEMENT, REIMAGINED
              </div>

              <h1 className="mt-8 max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Turn scattered work into
                <span className="mt-2 block bg-linear-to-r from-violet-400 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
                  clear progress.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-base leading-8 text-slate-400 sm:text-lg">
                Bring your projects, tasks, and teammates together.
                Plan smarter, collaborate in real time, and keep
                every project moving forward.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Link
                  to="/register"
                  className="rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition duration-200 hover:-translate-y-1 hover:shadow-violet-700/30"
                >
                  Start building for free →
                </Link>

                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-300 transition hover:text-white"
                >
                  Sign in
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-500">
                <span>✓ Project organization</span>
                <span>✓ Team collaboration</span>
                <span>✓ Real-time updates</span>
              </div>
            </div>

            {/* Animated Kanban preview */}
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-violet-600/20 blur-3xl" />

              <div className="relative">
                <KanbanPreview />
              </div>

              <p className="mt-5 text-center text-xs tracking-wide text-slate-500">
                A clearer view of every task. Every project. Every milestone.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="relative border-t border-white/5 bg-[#0D0D16] py-24"
        >
          <div className="mx-auto max-w-7xl px-6 sm:px-8">

            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
                Everything in one place
              </p>

              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                Everything your team needs to
                <span className="text-violet-400"> move faster.</span>
              </h2>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-400">
                From planning to execution, TaskFlow gives your team
                the tools to stay organized and make meaningful progress.
              </p>
            </div>

            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, body }, index) => (
                <div
                  key={title}
                  className="group rounded-2xl border border-white/8 bg-white/3 p-7 transition-all duration-300 hover:-translate-y-2 hover:border-violet-400/30 hover:bg-violet-500/6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-400 transition group-hover:bg-violet-500/20">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>

                  <p className="mt-7 text-xs font-semibold tracking-widest text-violet-400">
                    0{index + 1}
                  </p>

                  <h3 className="mt-3 text-base font-semibold leading-6 text-white">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="relative overflow-hidden border-t border-white/5 bg-[#09090F] py-24"
        >
          <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

          <div className="relative mx-auto max-w-7xl px-6 sm:px-8">

            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
                Simple workflow
              </p>

              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                From idea to done.
                <span className="block text-slate-500">
                  Three steps. One workspace.
                </span>
              </h2>

              <p className="mt-5 text-base leading-7 text-slate-400">
                Keep your workflow simple. Organize your work, collaborate
                with your team, and see progress as it happens.
              </p>
            </div>

            <div className="mt-16 grid gap-6 lg:grid-cols-3">
              {STEPS.map((step, i) => (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-white/10 bg-[#11111B] p-8 transition-all duration-300 hover:-translate-y-2 hover:border-violet-400/30"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold tracking-widest text-violet-400">
                      STEP 0{i + 1}
                    </span>

                    <span className="text-4xl font-bold text-white/8">
                      0{i + 1}
                    </span>
                  </div>

                  <div className="mt-10 h-1 w-12 rounded-full bg-linear-to-r from-violet-500 to-indigo-500" />

                  <h3 className="mt-7 text-xl font-bold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-white/5 bg-[#0D0D16] px-6 py-24 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-violet-400/20 bg-linear-to-br from-violet-950 via-[#241044] to-indigo-950 px-8 py-16 text-center shadow-2xl shadow-violet-950/30 sm:px-16 sm:py-20">

            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-500/20 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-[100px]" />

            <div className="relative">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
                Your next chapter starts here
              </p>

              <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                Make teamwork feel effortless.
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-violet-100/70">
                Bring your projects, people, and progress together.
                Start organizing your work with TaskFlow today.
              </p>

              <Link
                to="/register"
                className="mt-9 inline-flex items-center justify-center rounded-xl bg-white px-8 py-4 text-sm font-bold text-violet-950 shadow-lg transition duration-200 hover:-translate-y-1 hover:bg-violet-50"
              >
                Get started for free →
              </Link>

              <p className="mt-5 text-xs text-violet-200/50">
                Create your account and start organizing your projects.
              </p>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
