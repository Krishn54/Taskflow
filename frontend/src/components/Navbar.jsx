import { Link, useNavigate } from "react-router-dom";
import socket from "../services/socket";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
const navigate = useNavigate();
const { token, isAuthenticated, logout } = useAuth();
const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);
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
    await api.patch(
      `/notifications/${notification._id}/read`
    );

    setNotifications((prevNotifications) =>
      prevNotifications.map((item) =>
        item._id === notification._id
          ? { ...item, read: true }
          : item
      )
    );

    setShowNotifications(false);

    if (notification.project?._id) {
      navigate(`/projects/${notification.project._id}`);
    }
  } catch (error) {
    console.error(
      "Mark notification as read error:",
      error
    );
  }
};
return ( <header className="sticky top-0 z-20 border-b border-ink/5 bg-paper/80 backdrop-blur-md"> <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"> <Link to="/" className="flex items-center gap-2"> <span className="flex h-7 w-7 items-center justify-center rounded-md bg-flow-500 font-display text-sm font-bold text-white">
T </span>

      <span className="font-display text-lg font-semibold tracking-tight text-ink">
        TaskFlow
      </span>
    </Link>

    <div className="hidden items-center gap-8 sm:flex">
      <a
        href="#features"
        className="text-sm text-ink/70 transition hover:text-ink"
      >
        Features
      </a>

      <a
        href="#how-it-works"
        className="text-sm text-ink/70 transition hover:text-ink"
      >
        How it works
      </a>
    </div>

    <div className="flex items-center gap-3">
      {isAuthenticated ? (
        <>
        <div className="relative">
  <button
    onClick={() =>
      setShowNotifications((prev) => !prev)
    }
    className="relative text-xl"
  >
    🔔

    {notifications.some(
      (notification) => !notification.read
    ) && (
      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
    )}
  </button>

  {showNotifications && (
    <div className="absolute right-0 mt-3 w-80 rounded-xl border border-ink/10 bg-white p-3 shadow-lg">
      <h3 className="mb-3 font-semibold">
        Notifications
      </h3>

      {notifications.length === 0 ? (
        <p className="text-sm text-ink/50">
          No notifications
        </p>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <button
  key={notification._id}
  onClick={() =>
    handleNotificationClick(notification)
  }
  className={`w-full rounded-lg p-3 text-left text-sm transition ${
    notification.read
      ? "bg-white"
      : "bg-surface"
  } hover:bg-ink/5`}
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
            className="text-sm font-medium text-ink/70 transition hover:text-ink"
          >
            Dashboard
          </Link>
          <Link
  to="/profile"
  className="text-sm font-medium text-ink/70 transition hover:text-ink"
>
  Profile
</Link>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink hover:text-white"
          >
            Logout
          </button>
        </>
      ) : (
        <>
          <Link
            to="/login"
            className="text-sm font-medium text-ink/70 transition hover:text-ink"
          >
            Log in
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink/85"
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
