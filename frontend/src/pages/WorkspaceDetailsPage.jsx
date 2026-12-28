import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  ArrowLeft,
  ShieldCheck,
  Crown,
  UserRound,
  Loader2,
} from "lucide-react";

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
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const [memberError, setMemberError] = useState("");

  const fetchWorkspace = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/workspaces/${workspaceId}`);

      setWorkspace(response.data.workspace);
    } catch (error) {
      console.error("Workspace fetch error:", error);

      setError(error.response?.data?.message || "Failed to load workspace.");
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

      const response = await api.post(`/workspaces/${workspaceId}/members`, {
        email,
        role,
      });

      setWorkspace(response.data.workspace);
      setEmail("");
      setRole("member");
    } catch (error) {
      console.error("Add member error:", error);

      setMemberError(error.response?.data?.message || "Failed to add member.");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this member from the workspace?",
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(memberId);

      const response = await api.delete(
        `/workspaces/${workspaceId}/members/${memberId}`,
      );

      setWorkspace(response.data.workspace);
    } catch (error) {
      console.error("Remove member error:", error);

      setMemberError(
        error.response?.data?.message || "Failed to remove member.",
      );
    } finally {
      setRemovingMemberId(null);
    }
  };

  const getRoleStyle = (memberRole) => {
    switch (memberRole) {
      case "owner":
        return "border-amber-500/20 bg-amber-500/10 text-amber-400";
      case "admin":
        return "border-violet-500/20 bg-violet-500/10 text-violet-400";
      default:
        return "border-slate-500/20 bg-slate-500/10 text-slate-400";
    }
  };

  const getRoleIcon = (memberRole) => {
    switch (memberRole) {
      case "owner":
        return <Crown size={13} />;
      case "admin":
        return <ShieldCheck size={13} />;
      default:
        return <UserRound size={13} />;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#09090F]">
        <Navbar />

        <main className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-3 text-slate-400">
            <Loader2 size={20} className="animate-spin text-violet-400" />
            <p className="text-sm">Loading workspace...</p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col bg-[#09090F]">
        <Navbar />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start px-6 py-16">
          <div className="w-full rounded-2xl border border-rose-500/20 bg-[#11111B] p-8">
            <h1 className="text-2xl font-semibold text-white">
              Something went wrong
            </h1>

            <p className="mt-3 text-sm text-rose-400">{error}</p>

            <Link
              to="/projects"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              <ArrowLeft size={16} />
              Back to Projects
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  if (!workspace) return null;

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          {/* Back Navigation */}
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-violet-400"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>

          {/* Workspace Header */}
          <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-400">
                <Users size={14} />
                Workspace
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {workspace.name}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your workspace members and their roles.
              </p>
            </div>

            <div className="flex w-fit items-center gap-3 rounded-xl border border-white/10 bg-[#11111B] px-5 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Users size={20} />
              </div>

              <div>
                <p className="text-xl font-bold text-white">
                  {workspace.members?.length || 0}
                </p>
                <p className="text-xs text-slate-500">Total Members</p>
              </div>
            </div>
          </div>

          {/* Add Member */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#11111B] p-6 shadow-xl shadow-black/10 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <UserPlus size={19} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Add Workspace Member
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Invite an existing TaskFlow user to this workspace.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleAddMember}
              className="mt-6 grid gap-4 md:grid-cols-[1fr_200px_auto]"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter user email"
                className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
              />

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>

              <button
                type="submit"
                disabled={addingMember}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:-translate-y-0.5 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingMember ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    Add Member
                  </>
                )}
              </button>
            </form>

            {memberError && (
              <p className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
                {memberError}
              </p>
            )}
          </div>

          {/* Members Section */}
          <div className="mt-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Workspace Members
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  People who have access to this workspace.
                </p>
              </div>

              <span className="rounded-lg border border-white/10 bg-[#11111B] px-3 py-1.5 text-xs font-medium text-slate-400">
                {workspace.members?.length || 0} Members
              </span>
            </div>

            {workspace.members?.length > 0 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {workspace.members.map((member) => (
                  <div
                    key={member._id}
                    className="group rounded-2xl border border-white/10 bg-[#11111B] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/30 hover:shadow-xl hover:shadow-violet-950/10"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-500/20 to-indigo-500/20 text-lg font-bold text-violet-300">
                          {(member.user?.name || "?").charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {member.user?.name || "Unknown User"}
                          </h3>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {member.user?.email || "No email available"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getRoleStyle(member.role)}`}
                      >
                        {getRoleIcon(member.role)}
                        {member.role}
                      </span>

                      {member.role !== "owner" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member.user?._id)}
                          disabled={removingMemberId === member.user?._id}
                          className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removingMemberId === member.user?._id
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-[#11111B]/50 px-6 py-12 text-center">
                <Users size={30} className="mx-auto text-slate-600" />

                <h3 className="mt-4 font-semibold text-white">
                  No members found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Add members to start collaborating.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
