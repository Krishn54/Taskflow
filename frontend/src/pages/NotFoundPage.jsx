
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Compass } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-20">

        {/* Background Glows */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/10 blur-[120px]" />

        <div className="relative mx-auto max-w-xl text-center">

          {/* Icon */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
            <Compass size={30} className="text-violet-400" />
          </div>

          {/* 404 */}
          <h1 className="mt-8 bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent sm:text-9xl">
            404
          </h1>

          <h2 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Page not found
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
            Sorry, the page you're looking for doesn't exist
            or may have been moved. Let's get you back on track.
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:opacity-90"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>

            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-500/30 hover:bg-violet-500/10 hover:text-white"
            >
              View Projects
              <ArrowRight size={16} />
            </Link>
          </div>

          <p className="mt-10 text-xs text-slate-600">
            TaskFlow · Keep your work moving.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
