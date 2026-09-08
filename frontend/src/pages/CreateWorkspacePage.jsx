import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


  <main className="flex-1">
    <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 sm:pt-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Create a workspace
      </h1>

      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/65 sm:text-lg">
        Create a workspace to organize your projects and collaborate with your team.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-10 rounded-lg bg-surface p-8 shadow-card"
      >
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-semibold text-ink">
            Workspace Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My Team"
            className="w-full rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm text-ink focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        <div className="mt-6 flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Workspace"}
          </button>

          <Link
            to="/projects"
            className="text-sm font-semibold text-ink/70 hover:text-ink"
          >
            Cancel
          </Link>
        </div>
      </form>
    </section>
  </main>

  <Footer />
</div>


);
}
