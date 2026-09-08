import { useEffect, useState } from "react";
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
        name: name.trim()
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
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Profile
          </h1>

          <p className="mt-3 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg">
            Manage your account details and preferences.
          </p>
        </section>

        {/* Profile Card */}
        <section className="border-t border-ink/5 bg-surface">
  <div className="mx-auto max-w-6xl px-6 py-16">
    <div className="rounded-lg border border-ink/10 bg-white p-8 shadow-card">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        Account Information
      </h2>

      {loading && (
        <p className="mt-6 text-sm text-ink/60">
          Loading profile...
        </p>
      )}

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {user && !loading && (
        <form
          onSubmit={handleUpdateProfile}
          className="mt-6 space-y-5"
        >
          <div>
            <label
              htmlFor="name"
              className="text-sm font-semibold text-ink"
            >
              Name
            </label>

            {editing ? (
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                className="mt-2 w-full rounded-lg border border-ink/15 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-flow-500 focus:ring-2 focus:ring-flow-500/20"
              />
            ) : (
              <p className="mt-1 text-sm text-ink/70">
                {user.name}
              </p>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">
              Email
            </p>

            <p className="mt-1 text-sm text-ink/70">
              {user.email}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">
              Joined
            </p>

            <p className="mt-1 text-sm text-ink/70">
              {user.createdAt
                ? new Date(
                    user.createdAt
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric"
                  })
                : "—"}
            </p>
          </div>

          <div className="flex gap-3 pt-3">
            {!editing ? (
              <button
  type="button"
  onClick={(e) => {
    e.preventDefault();

    setName(user.name);
    setEditing(true);
    setSuccess("");
    setError("");
  }}
  className="rounded-lg bg-flow-500 px-5 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600"
>
  Edit Profile
</button>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-flow-500 px-5 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setName(user.name);
                    setEditing(false);
                    setError("");
                  }}
                  className="rounded-lg border border-ink/15 px-5 py-2 text-sm font-semibold text-ink transition hover:bg-paper"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      )}
    </div>
  </div>
</section>

        {/* Preferences */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Preferences
          </h2>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-surface p-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Dark Mode
                </p>

                <p className="mt-1 text-xs text-ink/50">
                  Change the appearance of TaskFlow.
                </p>
              </div>

              <button
                type="button"
                className="rounded bg-flow-500 px-3 py-1 text-xs font-semibold text-white hover:bg-flow-600"
              >
                Toggle
              </button>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-surface p-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Email Notifications
                </p>

                <p className="mt-1 text-xs text-ink/50">
                  Manage your notification preferences.
                </p>
              </div>

              <button
                type="button"
                className="rounded bg-flow-500 px-3 py-1 text-xs font-semibold text-white hover:bg-flow-600"
              >
                Manage
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

