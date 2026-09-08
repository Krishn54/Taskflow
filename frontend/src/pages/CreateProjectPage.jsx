import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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


return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


  <main className="flex-1">
    <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 sm:pt-24">
      <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
        Create a new project
      </h1>

      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/65 sm:text-lg">
        Name your project and add a description to start organizing your work.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-10 space-y-6 rounded-lg bg-surface p-8 shadow-card"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Project Name */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink">
            Project Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Redesign"
            className="w-full rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm text-ink focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink">
            Description
          </label>

          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly describe your project goals..."
            className="w-full rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm text-ink focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        {/* Workspace */}

<div>
  <label className="mb-2 block text-sm font-semibold text-ink">
    Workspace
  </label>

{loadingWorkspaces ? ( <p className="text-sm text-ink/60">
Loading workspaces... </p>
) : workspaces.length === 0 ? ( <div> <p className="text-sm text-red-500">
No workspace found. </p>

  <Link
    to="/workspaces/new"
    className="mt-2 inline-block text-sm font-semibold text-flow-600 hover:text-flow-700"
  >
    Create a workspace →
  </Link>
</div>


) : (
<select
value={workspaceId}
onChange={(e) => setWorkspaceId(e.target.value)}
className="w-full rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm text-ink focus:border-flow-500 focus:ring-flow-500"
>
{workspaces.map((workspace) => ( <option
       key={workspace._id}
       value={workspace._id}
     >
{workspace.name} </option>
))} </select>
)}

</div>


        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={
              submitting ||
              loadingWorkspaces ||
              workspaces.length === 0
            }
            className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Creating..."
              : "Create Project"}
          </button>

          <Link
            to="/projects"
            className="text-sm font-semibold text-ink/70 transition hover:text-ink"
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
