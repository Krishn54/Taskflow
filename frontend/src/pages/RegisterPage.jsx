import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";

export default function RegisterPage() {
const navigate = useNavigate();

const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
e.preventDefault();
try {
  setError("");
  setLoading(true);

  const response = await api.post("/auth/register", {
    name,
    email,
    password
  });

  console.log(response.data);

  navigate("/login");
} catch (error) {
  setError(
    error.response?.data?.message ||
    "Registration failed. Please try again."
  );
} finally {
  setLoading(false);
}

};

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />

```
  <main className="flex flex-1 items-center justify-center px-6 py-12">
    <div className="w-full max-w-md rounded-lg border border-ink/10 bg-surface p-8 shadow-card">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        Create your TaskFlow account
      </h1>

      <p className="mt-2 text-sm text-ink/60">
        Sign up to start managing projects and tasks with your team.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5"
      >
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-ink"
          >
            Full Name
          </label>

          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink shadow-sm focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-ink"
          >
            Email
          </label>

          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink shadow-sm focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-ink"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink shadow-sm focus:border-flow-500 focus:ring-flow-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-flow-500 px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-ink/70">
        <p>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-flow-600 hover:text-flow-700"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  </main>

  <Footer />
</div>

);
}
