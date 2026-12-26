
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FolderPlus,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Layers3,
  FileText,
} from "lucide-react";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import api from "../services/api.js";

export default function CreateProjectPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceId, setWorkspaceId] = useState("");

  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch user's workspaces
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const response = await api.get("/workspaces/my");

        const userWorkspaces =
          response.data.workspaces || [];

        setWorkspaces(userWorkspaces);

        if (userWorkspaces.length > 0) {
          setWorkspaceId(userWorkspaces[0]._id);
        }
      } catch (error) {
        console.error(error);

        setError(
          error.response?.data?.message ||
            "Failed to load workspaces."
        );
      } finally {
        setLoadingWorkspaces(false);
      }
    };

    fetchWorkspaces();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!workspaceId) {
      setError("Please select a workspace.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await api.post(
        `/projects/workspace/${workspaceId}`,
        {
          name: name.trim(),
          description: description.trim(),
        }
      );

      navigate("/projects");
    } catch (error) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Failed to create project."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <section className="w-full max-w-3xl">

          {/* Back Navigation */}
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-violet-400"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>

          {/* Page Heading */}
          <div className="mt-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
              <FolderPlus size={23} />
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Create a new project
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Give your project a name, add some details, and
              choose the workspace where your team will collaborate.
            </p>
          </div>

          {/* Project Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-9 space-y-6 rounded-2xl border border-white/10 bg-[#11111B] p-6 shadow-2xl shadow-black/20 sm:p-8"
          >
            {/* Form Header */}
            <div className="flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <Layers3 size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Project Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the basic information for your project.
                </p>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
                {error}
              </div>
            )}

            {/* Project Name */}
            <div>
              <label
                htmlFor="project-name"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Project Name
              </label>

              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Website Redesign"
                className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="project-description"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"
              >
                <FileText size={15} className="text-slate-500" />
                Description
                <span className="text-xs font-normal text-slate-600">
                  (Optional)
                </span>
              </label>

              <textarea
                id="project-description"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe your project goals..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            {/* Workspace */}
            <div>
              <label
                htmlFor="workspace"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Workspace
              </label>

              {loadingWorkspaces ? (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-slate-400">
                  <Loader2
                    size={16}
                    className="animate-spin text-violet-400"
                  />
                  Loading workspaces...
                </div>
              ) : workspaces.length === 0 ? (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-sm text-amber-400">
                    No workspace found.
                  </p>

                  <Link
                    to="/workspaces/new"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                  >
                    Create a workspace
                    <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <select
                  id="workspace"
                  value={workspaceId}
                  onChange={(e) => setWorkspaceId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
                >
                  {workspaces.map((workspace) => (
                    <option
                      key={workspace._id}
                      value={workspace._id}
                    >
                      {workspace.name}
                    </option>
                  ))}
                </select>
              )}

              {!loadingWorkspaces && workspaces.length > 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  Select the workspace where this project belongs.
                </p>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <Link
                to="/projects"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingWorkspaces ||
                  workspaces.length === 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:-translate-y-0.5 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Project
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
