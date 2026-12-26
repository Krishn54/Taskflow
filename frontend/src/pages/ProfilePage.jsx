
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  CalendarDays,
  Pencil,
  Check,
  X,
  Loader2,
  ShieldCheck,
  Settings,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/profile");

        setUser(response.data.user);
        setName(response.data.user.name);
      } catch (error) {
        console.error("Profile fetch error:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch(
        "/users/profile",
        {
          name: name.trim(),
        }
      );

      setUser(response.data.user);
      setName(response.data.user.name);
      setEditing(false);

      setSuccess("Profile updated successfully.");
    } catch (error) {
      console.error("Update profile error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user.name);
    setEditing(false);
    setError("");
    setSuccess("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">

        {/* Page Header */}
        <section className="border-b border-white/5 bg-[#0D0D16]">
          <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                <UserRound size={22} />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Profile
                </h1>

                <p className="mt-1 text-sm text-slate-400">
                  Manage your account details and information.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[280px_1fr]">

            {/* Profile Sidebar */}
            <aside className="h-fit rounded-2xl border border-white/10 bg-[#11111B] p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-violet-500 to-indigo-600 text-3xl font-bold text-white shadow-xl shadow-violet-950/30">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-white">
                  {user?.name || "Your Profile"}
                </h2>

                <p className="mt-1 max-w-full truncate text-sm text-slate-500">
                  {user?.email || "Account information"}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                  <ShieldCheck size={13} />
                  Account
                </span>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs leading-5 text-slate-500">
                  Keep your account information up to date so your
                  workspace members can identify you.
                </p>
              </div>
            </aside>

            {/* Account Information */}
            <div className="space-y-6">

              <div className="rounded-2xl border border-white/10 bg-[#11111B] p-6 shadow-xl shadow-black/10 sm:p-8">

                {/* Section Heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-semibold text-white">
                      Account Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      View and update your personal details.
                    </p>
                  </div>

                  {user && !loading && !editing && (
                    <button
                      type="button"
                      onClick={() => {
                        setName(user.name);
                        setEditing(true);
                        setSuccess("");
                        setError("");
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-400 transition hover:bg-violet-500/20"
                    >
                      <Pencil size={15} />
                      Edit Profile
                    </button>
                  )}
                </div>

                {/* Loading */}
                {loading && (
                  <div className="flex items-center gap-3 py-12 text-sm text-slate-400">
                    <Loader2
                      size={19}
                      className="animate-spin text-violet-400"
                    />
                    Loading profile...
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="mt-6 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400">
                    {error}
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                    {success}
                  </div>
                )}

                {/* Profile Form */}
                {user && !loading && (
                  <form
                    onSubmit={handleUpdateProfile}
                    className="mt-8 space-y-6"
                  >

                    {/* Name */}
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"
                      >
                        <UserRound
                          size={15}
                          className="text-slate-500"
                        />
                        Full Name
                      </label>

                      {editing ? (
                        <input
                          id="profile-name"
                          type="text"
                          value={name}
                          onChange={(e) =>
                            setName(e.target.value)
                          }
                          placeholder="Enter your name"
                          className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                        />
                      ) : (
                        <div className="rounded-xl border border-white/5 bg-[#09090F]/70 px-4 py-3 text-sm text-slate-200">
                          {user.name}
                        </div>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                        <Mail
                          size={15}
                          className="text-slate-500"
                        />
                        Email Address
                      </label>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#09090F]/70 px-4 py-3">
                        <span className="truncate text-sm text-slate-400">
                          {user.email}
                        </span>

                        <span className="shrink-0 rounded-md border border-white/10 px-2 py-1 text-[10px] font-medium text-slate-500">
                          Read only
                        </span>
                      </div>
                    </div>

                    {/* Joined Date */}
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                        <CalendarDays
                          size={15}
                          className="text-slate-500"
                        />
                        Member Since
                      </label>

                      <div className="rounded-xl border border-white/5 bg-[#09090F]/70 px-4 py-3 text-sm text-slate-400">
                        {user.createdAt
                          ? new Date(
                              user.createdAt
                            ).toLocaleDateString("en-US", {
                              month: "long",
                              year: "numeric",
                            })
                          : "—"}
                      </div>
                    </div>

                    {/* Edit Actions */}
                    {editing && (
                      <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? (
                            <>
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Check size={16} />
                              Save Changes
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancel}
                          disabled={saving}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                        >
                          <X size={16} />
                          Cancel
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </div>

              {/* Account Settings Information */}
              <div className="rounded-2xl border border-white/10 bg-[#11111B] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <Settings size={19} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-white">
                      Account Settings
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Your account preferences.
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-white/5 bg-[#09090F]/70 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      size={18}
                      className="mt-0.5 shrink-0 text-violet-400"
                    />

                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        Account security
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Your account is protected using authenticated
                        access. Keep your login credentials secure.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
