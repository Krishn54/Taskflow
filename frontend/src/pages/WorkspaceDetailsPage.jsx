import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";

export default function WorkspaceDetailsPage() {
const { workspaceId } = useParams();

const [workspace, setWorkspace] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [email, setEmail] = useState("");
const [role, setRole] = useState("member");
const [addingMember, setAddingMember] = useState(false);
const [memberError, setMemberError] = useState("");

const fetchWorkspace = async () => {
try {
setLoading(true);
setError("");

  const response = await api.get(
    `/workspaces/${workspaceId}`
  );

  setWorkspace(response.data.workspace);

} catch (error) {
  console.error("Workspace fetch error:", error);

  setError(
    error.response?.data?.message ||
    "Failed to load workspace."
  );
} finally {
  setLoading(false);
}


};

useEffect(() => {
fetchWorkspace();
}, [workspaceId]);

const handleAddMember = async (e) => {
e.preventDefault();


if (!email.trim()) {
  setMemberError("Email is required");
  return;
}

try {
  setAddingMember(true);
  setMemberError("");

  const response = await api.post(
    `/workspaces/${workspaceId}/members`,
    {
      email,
      role
    }
  );

  setWorkspace(response.data.workspace);

  setEmail("");
  setRole("member");

} catch (error) {
  console.error("Add member error:", error);

  setMemberError(
    error.response?.data?.message ||
    "Failed to add member."
  );
} finally {
  setAddingMember(false);
}


};

if (loading) {
return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


    <main className="flex flex-1 items-center justify-center">
      <p className="text-ink/60">
        Loading workspace...
      </p>
    </main>

    <Footer />
  </div>
);


}

if (error) {
return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start px-6 py-16">
      <h1 className="text-2xl font-semibold text-ink">
        Something went wrong
      </h1>

      <p className="mt-3 text-red-500">
        {error}
      </p>

      <Link
        to="/projects"
        className="mt-6 rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white"
      >
        ← Back
      </Link>
    </main>

    <Footer />
  </div>
);


}

if (!workspace) return null;

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


  <main className="flex-1">
    <section className="mx-auto max-w-6xl px-6 py-12">

      <Link
        to="/projects"
        className="text-sm font-semibold text-flow-600 hover:text-flow-700"
      >
        ← Back to Projects
      </Link>

      <h1 className="mt-6 text-3xl font-semibold text-ink">
        {workspace.name}
      </h1>

      {/* Add Member */}
      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <h2 className="text-xl font-semibold text-ink">
          Add Member
        </h2>

        <form
          onSubmit={handleAddMember}
          className="mt-5 space-y-4"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter user email"
            className="w-full rounded-lg border border-ink/20 px-4 py-3 text-sm"
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-ink/20 bg-white px-4 py-3 text-sm"
          >
            <option value="member">
              Member
            </option>

            <option value="admin">
              Admin
            </option>
          </select>

          {memberError && (
            <p className="text-sm text-red-500">
              {memberError}
            </p>
          )}

          <button
            type="submit"
            disabled={addingMember}
            className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {addingMember
              ? "Adding..."
              : "Add Member"}
          </button>
        </form>
      </div>

      {/* Members */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold text-ink">
          Members
        </h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {workspace.members?.map((member) => (
            <div
              key={member._id}
              className="rounded-lg border border-ink/10 bg-white p-5"
            >
              <h3 className="font-semibold text-ink">
                {member.user?.name || "Unknown User"}
              </h3>

              <p className="mt-1 text-sm text-ink/60">
                {member.user?.email}
              </p>

              <span className="mt-3 inline-block rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink/60">
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </div>

    </section>
  </main>

  <Footer />
</div>

);
}
