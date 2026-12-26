
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Layers3,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";

export default function CreateWorkspacePage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Workspace name is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/workspaces", {
        name: name.trim(),
      });

      navigate("/projects");
    } catch (error) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Failed to create workspace."
      );
    } finally {
      setLoading(false);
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
              <Layers3 size={23} />
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Create a workspace
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Create a workspace to organize your projects,
              manage your team, and keep your work in one place.
            </p>
          </div>

          {/* Workspace Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-9 rounded-2xl border border-white/10 bg-[#11111B] p-6 shadow-2xl shadow-black/20 sm:p-8"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <Users size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Workspace Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Start by giving your workspace a name.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
                {error}
              </div>
            )}

            <div className="mt-6">
              <label
                htmlFor="workspace-name"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Workspace Name
              </label>

              <input
                id="workspace-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. My Team"
                className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />

              <p className="mt-2 text-xs text-slate-500">
                Choose a name that represents your team or project group.
              </p>
            </div>

            {/* Form Actions */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
              <Link
                to="/projects"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:-translate-y-0.5 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Workspace
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Supporting Information */}
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/5 bg-white/2 p-4">
            <Users size={17} className="mt-0.5 shrink-0 text-violet-400" />

            <p className="text-xs leading-5 text-slate-500">
              After creating your workspace, you can add team members
              and assign them appropriate roles.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
