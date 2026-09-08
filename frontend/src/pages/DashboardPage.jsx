import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import socket from "../services/socket";
export default function DashboardPage() {
const [projects, setProjects] = useState([]);
const [activities, setActivities] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Fetching workspaces...");

      const workspaceResponse = await api.get("/workspaces/my");

      console.log("Workspaces:", workspaceResponse.data);

      const workspaces =
        workspaceResponse.data.workspaces || [];

      console.log("Fetching activities...");

      const activitiesResponse = await api.get(
        "/activities"
      );

      console.log("Activities:", activitiesResponse.data);

      setActivities(
        activitiesResponse.data.activities || []
      );

      if (workspaces.length === 0) {
        setProjects([]);
        return;
      }

      const workspaceId = workspaces[0]._id;

      console.log("Fetching projects...");

      const projectsResponse = await api.get(
        `/projects/workspace/${workspaceId}`
      );

      console.log("Projects:", projectsResponse.data);

      setProjects(
        projectsResponse.data.projects || []
      );

    } catch (error) {
      console.error("DASHBOARD ERROR:", error);
      console.error("Response:", error.response?.data);
      console.error("Status:", error.response?.status);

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
useEffect(() => {
  const handleActivityCreated = (activity) => {
    console.log("REAL-TIME ACTIVITY:", activity);

    setActivities((prevActivities) => [
      activity,
      ...prevActivities
    ]);
  };

  socket.on(
    "activityCreated",
    handleActivityCreated
  );

  return () => {
    socket.off(
      "activityCreated",
      handleActivityCreated
    );
  };
}, []);
const totalProjects = projects.length;

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />

  <main className="flex-1">
    {/* Header */}
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Your Dashboard
      </h1>

      <p className="mt-3 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg">
        Welcome back! Manage boards, track tasks, and keep your team in sync.
      </p>
    </section>

    {/* Loading */}
    {loading && (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <p className="text-ink/60">
          Loading dashboard...
        </p>
      </div>
    )}

    {/* Error */}
    {error && (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      </div>
    )}

    {/* Projects Overview */}
{!loading && !error && (
  <section className="border-t border-ink/5 bg-surface">
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Your Projects
        </h2>

        {projects.length > 0 && (
          <Link
            to="/projects"
            className="text-sm font-semibold text-flow-600 hover:text-flow-700"
          >
            View all →
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-ink/20 bg-white px-6 py-14 text-center">
          <h3 className="text-xl font-semibold text-ink">
            No projects yet
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
            Create your first project and start organizing your tasks.
          </p>

          <Link
            to="/projects"
            className="mt-6 inline-block rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-flow-600"
          >
            Create your first project
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project._id}
              className="rounded-lg border border-ink/10 bg-white p-6 shadow-card transition hover:shadow-lg"
            >
              <h3 className="text-lg font-semibold text-ink">
                {project.name}
              </h3>

              <p className="mt-2 text-sm text-ink/60">
                {project.description ||
                  "Track tasks and move work forward."}
              </p>

              <Link
                to={`/project-details/${project._id}`}
                className="mt-4 inline-block text-sm font-semibold text-flow-600 hover:text-flow-700"
              >
                Open project →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
)}
{/* Dashboard Stats */}
<section className="border-t border-ink/5 bg-paper">
  <div className="mx-auto max-w-6xl px-6 py-10">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      
      <div className="rounded-xl border border-ink/10 bg-surface p-5 shadow-card">
        <p className="text-sm text-ink/60">
          Total Projects
        </p>

        <p className="mt-2 text-3xl font-semibold text-ink">
          {totalProjects}
        </p>

        <p className="mt-1 text-xs text-ink/50">
          Projects you can access
        </p>
      </div>

      <div className="rounded-xl border border-ink/10 bg-surface p-5 shadow-card">
        <p className="text-sm text-ink/60">
          Recent Activities
        </p>

        <p className="mt-2 text-3xl font-semibold text-ink">
          {activities.length}
        </p>

        <p className="mt-1 text-xs text-ink/50">
          Latest workspace activity
        </p>
      </div>

      <div className="rounded-xl border border-ink/10 bg-surface p-5 shadow-card">
        <p className="text-sm text-ink/60">
          Active Workspace
        </p>

        <p className="mt-2 truncate text-xl font-semibold text-ink">
          Workspace
        </p>

        <p className="mt-1 text-xs text-ink/50">
          Your current workspace
        </p>
      </div>

    </div>
  </div>
</section>
    {/* Recent Activity */}
    {!loading && !error && (
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Recent Activity
        </h2>

        <div className="mt-8 space-y-4">
          {activities.length > 0 ? (
  activities.map((activity) => (
    <div
      key={activity._id}
      className="rounded-lg border border-ink/10 bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-ink">
            {activity.user?.name || "Someone"}
          </p>

          <p className="mt-1 text-sm text-ink/70">
            {activity.action}
          </p>

          {activity.details && (
            <p className="mt-1 text-sm text-ink/60">
              {activity.details}
            </p>
          )}

          {activity.task && (
            <p className="mt-2 text-xs text-ink/50">
              Task: {activity.task.title}
            </p>
          )}
        </div>

        <span className="whitespace-nowrap text-xs text-ink/40">
          {new Date(activity.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  ))
) : (
  <p className="text-ink/60">
    No recent activity.
  </p>
)}
        </div>
      </section>
    )}

    {/* CTA */}
    <section className="border-t border-ink/5 bg-ink">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
        <h2 className="max-w-md font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Create a new project and start organizing tasks.
        </h2>

        <Link
          to="/projects"
          className="shrink-0 rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-flow-600"
        >
          View Projects
        </Link>
      </div>
    </section>
  </main>

  <Footer />
</div>

);
}
