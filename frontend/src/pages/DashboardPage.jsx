
import { useEffect, useState } from "react";
import {
  FolderKanban,
  Activity,
  Users,
  ArrowRight,
  Plus,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";
import socket from "../services/socket";

export default function DashboardPage() {
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [workspaceResponse, activitiesResponse] =
        await Promise.all([
          api.get("/workspaces/my"),
          api.get("/activities"),
        ]);

      const workspaces =
        workspaceResponse.data.workspaces || [];

      setActiveWorkspace(workspaces[0] || null);

      setActivities(
        activitiesResponse.data.activities || []
      );

      if (workspaces.length === 0) {
        setProjects([]);
        return;
      }

      const workspaceId = workspaces[0]._id;

      const projectsResponse = await api.get(
        `/projects/workspace/${workspaceId}`
      );

      setProjects(
        projectsResponse.data.projects || []
      );

    } catch (error) {
      console.error("DASHBOARD ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);

  // Listen for real-time activity updates
useEffect(() => {
  const handleActivityCreated = (activity) => {
    setActivities((prevActivities) => {
      const alreadyExists = prevActivities.some(
        (item) => item._id === activity._id
      );

      if (alreadyExists) return prevActivities;

      return [activity, ...prevActivities];
    });
  };

  socket.on("activityCreated", handleActivityCreated);

  return () => {
    socket.off("activityCreated", handleActivityCreated);
  };
}, []);

  const totalProjects = projects.length;

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">
        {/* Dashboard Header */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl" />

          <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
                Workspace overview
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Your Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                Manage your projects, monitor team activity, and
                keep your work moving forward.
              </p>

              {activeWorkspace && (
                <p className="mt-4 text-sm text-slate-500">
                  Current workspace:
                  <span className="ml-2 font-medium text-violet-300">
                    {activeWorkspace.name}
                  </span>
                </p>
              )}
            </div>

            <Link
              to="/projects/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 hover:shadow-violet-700/30"
            >
              <Plus size={18} />
              Create Project
            </Link>
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11111B] p-6 text-sm font-medium text-slate-300">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
              Loading your dashboard...
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm font-medium text-red-300">
              {error}
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Dashboard Stats */}
            <section className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Total Projects */}
                <div className="group rounded-2xl border border-white/10 bg-[#11111B] p-6 transition duration-200 hover:-translate-y-1 hover:border-violet-500/30 hover:bg-[#171421]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-400">
                      Total Projects
                    </p>

                    <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                      <FolderKanban size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                    {totalProjects}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Projects you can access
                  </p>
                </div>

                {/* Recent Activities */}
                <div className="group rounded-2xl border border-white/10 bg-[#11111B] p-6 transition duration-200 hover:-translate-y-1 hover:border-indigo-500/30 hover:bg-[#171421]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-400">
                      Recent Activities
                    </p>

                    <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
                      <Activity size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                    {activities.length}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Latest workspace activity
                  </p>
                </div>

                {/* Active Workspace */}
                <div className="group rounded-2xl border border-white/10 bg-[#11111B] p-6 transition duration-200 hover:-translate-y-1 hover:border-emerald-500/30 hover:bg-[#171421]">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-400">
                      Active Workspace
                    </p>

                    <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                      <Users size={21} />
                    </div>
                  </div>

                  <p className="mt-5 truncate text-xl font-bold text-white">
                    {activeWorkspace?.name || "No workspace"}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Your current workspace
                  </p>
                </div>
              </div>
            </section>

            {/* Projects Overview */}
            <section className="border-t border-white/10 bg-[#0D0D16]">
              <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-violet-400">
                      Stay organized
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                      Your Projects
                    </h2>
                  </div>

                  {projects.length > 0 && (
                    <Link
                      to="/projects"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                    >
                      View all
                      <ArrowRight size={16} />
                    </Link>
                  )}
                </div>

                {projects.length === 0 ? (
                  <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-[#11111B] px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                      <FolderKanban size={26} />
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-white">
                      No projects yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                      You haven't created any projects yet.
                      Create your first project to organize tasks
                      and collaborate with your team.
                    </p>

                    <Link
                      to="/projects/new"
                      className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                      <Plus size={17} />
                      Create your first project
                    </Link>
                  </div>
                ) : (
                  <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                      <div
                        key={project._id}
                        className="group rounded-2xl border border-white/10 bg-[#11111B] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/30 hover:bg-[#171421]"
                      >
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                          <FolderKanban size={21} />
                        </div>

                        <h3 className="mt-5 text-lg font-semibold text-white transition-colors group-hover:text-violet-300">
                          {project.name}
                        </h3>

                        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-400">
                          {project.description ||
                            "Track tasks and move work forward."}
                        </p>

                        <Link
                          to={`/project-details/${project._id}`}
                          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                        >
                          Open project
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Recent Activity */}
            <section className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                  <Clock3 size={21} />
                </div>

                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Recent Activity
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Keep track of what's happening in your workspace.
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                {activities.length > 0 ? (
                  activities.map((activity) => (
                    <div
                      key={activity._id}
                      className="rounded-2xl border border-white/10 bg-[#11111B] p-5 transition hover:border-white/20 hover:bg-[#171421]"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <p className="font-semibold text-white">
                            {activity.user?.name || "Someone"}
                          </p>

                          <p className="mt-1 text-sm font-medium text-violet-300">
                            {activity.action}
                          </p>

                          {activity.details && (
                            <p className="mt-1 text-sm leading-6 text-slate-400">
                              {activity.details}
                            </p>
                          )}

                          {activity.task && (
                            <p className="mt-3 text-xs text-slate-500">
                              Task: {activity.task.title}
                            </p>
                          )}
                        </div>

                        <span className="whitespace-nowrap text-xs font-medium text-slate-500">
                          {new Date(
                            activity.createdAt
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-[#11111B] px-6 py-12 text-center">
                    <Activity
                      size={28}
                      className="mx-auto text-slate-500"
                    />

                    <p className="mt-4 font-medium text-slate-300">
                      No recent activity
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Activity will appear here as your team works.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Call to Action */}
            <section className="border-t border-white/10 bg-[#0D0D16]">
              <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
                <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-linear-to-br from-violet-950/70 via-[#171421] to-indigo-950/50 px-7 py-12 sm:px-12">
                  <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

                  <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Ready to move your work forward?
                      </h2>

                      <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
                        Create a project, organize tasks, and keep
                        your team working together.
                      </p>
                    </div>

                    <Link
                      to="/projects/new"
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-0.5 hover:shadow-violet-700/30"
                    >
                      Create Project
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
