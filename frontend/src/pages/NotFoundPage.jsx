import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="text-center">
          <h1 className="font-display text-6xl font-bold text-flow-500">404</h1>
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Page not found
          </h2>
          <p className="mt-3 max-w-md mx-auto text-base leading-relaxed text-ink/65 sm:text-lg">
            Sorry, the page you’re looking for doesn’t exist or has been moved.
          </p>

          <div className="mt-8 flex flex-wrap justify-center  items-center gap-4">
            <Link
              to="/"
              className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-flow-600"
            >
              Back to Home
            </Link>
            <Link
              to="/projects"
              className="text-sm font-semibold text-ink/70 transition hover:text-ink"
            >
              View Projects →
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
