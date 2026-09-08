import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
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

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


  <main className="flex-1">

    {/* Header */}
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Your Projects
      </h1>

      <p className="mt-3 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg">
        Manage all your projects in one place. Create new projects or open existing ones.
      </p>
    </section>

    {/* Projects */}
    <section className="border-t border-ink/5 bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-16">

        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Projects
          </h2>

          <Link
            to="/projects/new"
            className="rounded-lg bg-flow-500 px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600"
          >
            + New Project
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <p className="mt-10 text-ink/60">
            Loading projects...
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="mt-10 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && projects.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed border-ink/20 bg-white px-6 py-14 text-center">
            <h3 className="text-xl font-semibold text-ink">
              No projects yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/60">
              Create your first project and start organizing your tasks.
            </p>

            <Link
              to="/projects/new"
              className="mt-6 inline-block rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-flow-600"
            >
              + Create Project
            </Link>
          </div>
        )}

        {/* Projects Grid */}
        {!loading && !error && projects.length > 0 && (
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
                  Open →
                </Link>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>

  </main>

  <Footer />
</div>

);
}
