
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  ArrowRight,
  Layers3,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/projects/my");

        setProjects(response.data.projects || []);
      } catch (error) {
        console.error(error);

        setError(
          error.response?.data?.message ||
            "Failed to load projects."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl" />

          <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
                Project management
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Your Projects
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                Manage all your projects in one place. Create new
                projects or open existing ones.
              </p>
            </div>

            <Link
              to="/projects/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 hover:shadow-violet-700/30"
            >
              <Plus size={18} />
              New Project
            </Link>
          </div>
        </section>

        {/* Projects Section */}
        <section className="bg-[#0D0D16]">
          <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-violet-400">
                  Your workspace
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  All Projects
                </h2>
              </div>

              {!loading && !error && (
                <span className="rounded-lg border border-white/10 bg-[#171421] px-3 py-2 text-sm font-medium text-slate-300">
                  {projects.length}{" "}
                  {projects.length === 1 ? "Project" : "Projects"}
                </span>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11111B] p-6 text-sm font-medium text-slate-300">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                Loading projects...
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && projects.length === 0 && (
              <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-[#11111B] px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                  <FolderKanban size={30} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-white">
                  No projects yet
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
                  Create your first project and start organizing
                  your tasks. Keep your team's work structured
                  and moving forward.
                </p>

                <Link
                  to="/projects/new"
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  <Plus size={18} />
                  Create Project
                </Link>
              </div>
            )}

            {/* Projects Grid */}
            {!loading && !error && projects.length > 0 && (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <div
                    key={project._id}
                    className="group rounded-2xl border border-white/10 bg-[#11111B] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/30 hover:bg-[#171421]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                        <Layers3 size={21} />
                      </div>

                      <span className="rounded-lg border border-white/10 bg-white/3 px-2.5 py-1 text-xs font-medium text-slate-500">
                        Project
                      </span>
                    </div>

                    <h3 className="mt-6 wrap-break-word text-lg font-semibold text-white transition-colors group-hover:text-violet-300">
                      {project.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-400">
                      {project.description ||
                        "Track tasks and move work forward."}
                    </p>

                    <div className="mt-6 border-t border-white/10 pt-4">
                      <Link
                        to={`/project-details/${project._id}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                      >
                        Open Project
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        {!loading && !error && projects.length > 0 && (
          <section className="border-t border-white/10 bg-[#09090F]">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
              <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-violet-500/20 bg-linear-to-br from-violet-950/40 to-indigo-950/30 p-7 sm:flex-row sm:items-center sm:p-9">
                <div className="flex items-start gap-4">
                  <div className="hidden rounded-xl bg-violet-500/10 p-3 text-violet-400 sm:block">
                    <FolderKanban size={24} />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Have another idea?
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Start a new project and bring your next idea
                      to life.
                    </p>
                  </div>
                </div>

                <Link
                  to="/projects/new"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                >
                  <Plus size={17} />
                  New Project
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
