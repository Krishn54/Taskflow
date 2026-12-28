import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";
export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const isLandingPage = location.pathname === "/";
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const response = await api.get("/notifications");
        setNotifications(response.data.notifications || []);
      } catch (error) {
        console.error("Fetch notifications error:", error);
      }
    };

    fetchNotifications();
  }, [isAuthenticated]);

  const handleNotificationClick = async (notification) => {
    try {
      await api.patch(`/notifications/${notification._id}/read`);

      setNotifications((prevNotifications) =>
        prevNotifications.map((item) =>
          item._id === notification._id ? { ...item, read: true } : item,
        ),
      );

      setShowNotifications(false);

      if (notification.project?._id) {
        navigate(`/projects/${notification.project._id}`);
      }
    } catch (error) {
      console.error("Mark notification as read error:", error);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#09090F]/85 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 font-bold text-white">
            T
          </span>

          <span className="font-display text-lg font-semibold tracking-tight text-white">
            TaskFlow
          </span>
        </Link>

        {/* Navigation links */}
        {isLandingPage && (
          <div className="hidden items-center gap-8 sm:flex">
            <a
              href="#features"
              className="text-sm text-slate-400 transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm text-slate-400 transition hover:text-white"
            >
              How it works
            </a>
          </div>
        )}

        {/* Authentication actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="relative rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  aria-label="Notifications"
                >
                  <Bell size={21} strokeWidth={1.8} />

                  {notifications.some((notification) => !notification.read) && (
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-slate-900" />
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 rounded-xl border border-white/10 bg-[#171421] p-3 text-white shadow-xl">
                    <h3 className="mb-3 font-semibold text-white">
                      Notifications
                    </h3>

                    {notifications.length === 0 ? (
                      <p className="text-sm text-slate-400">No notifications</p>
                    ) : (
                      <div className="max-h-80 space-y-2 overflow-y-auto">
                        {notifications.map((notification) => (
                          <button
                            key={notification._id}
                            onClick={() =>
                              handleNotificationClick(notification)
                            }
                            className={`w-full rounded-lg p-3 text-left text-sm transition ${
                              notification.read
                                ? "bg-white/3 text-slate-300"
                                : "bg-violet-500/10 text-white"
                            } hover:bg-white/10`}
                          >
                            {notification.message}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                to="/dashboard"
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                to="/profile"
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Profile
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-0.5 hover:shadow-violet-700/30"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
