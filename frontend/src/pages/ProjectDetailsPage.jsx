import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  FolderKanban,
  Plus,
  UserRound,
  Layers3,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api.js";
import TaskCard from "../components/TaskCard.jsx";
import BoardColumn from "../components/BoardColumn";
import socket from "../services/socket";

import {
  DndContext,
  PointerSensor,
  DragOverlay,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { arrayMove, SortableContext } from "@dnd-kit/sortable";

export default function ProjectDetailsPage() {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(false);

  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  const [activeTask, setActiveTask] = useState(null);
  const [workspaceMembers, setWorkspaceMembers] = useState([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  // Fetch project, tasks and workspace members
  const fetchProjectData = async () => {
    try {
      setLoading(true);
      setError("");

      const [projectResponse, tasksResponse] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
      ]);

      setProject(projectResponse.data.project);

      const workspaceId = projectResponse.data.project.workspace._id;

      setTasks(tasksResponse.data.tasks || []);

      const workspaceResponse = await api.get(`/workspaces/${workspaceId}`);

      setWorkspaceMembers(workspaceResponse.data.workspace.members);
    } catch (error) {
      console.error("Project fetch error:", error);

      setError(error.response?.data?.message || "Failed to load project.");
    } finally {
      setLoading(false);
    }
  };

  // Socket connection listener
  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
    };

    socket.on("connect", handleConnect);

    return () => {
      socket.off("connect", handleConnect);
    };
  }, []);

  // Fetch project data
  useEffect(() => {
    fetchProjectData();
  }, [projectId]);

  // Join workspace room
  useEffect(() => {
    const workspaceId = project?.workspace?._id;

    if (!workspaceId) return;

    const joinWorkspace = () => {
      socket.emit("joinWorkspace", workspaceId, (response) => {
        if (!response?.success) {
          console.error("Workspace join failed:", response?.message);
          return;
        }

        console.log("Joined workspace:", workspaceId);
      });
    };

    if (socket.connected) {
      joinWorkspace();
    }

    socket.on("connect", joinWorkspace);

    return () => {
      socket.off("connect", joinWorkspace);

      if (socket.connected) {
        socket.emit("leaveWorkspace", workspaceId);
      }
    };
  }, [project?.workspace?._id]);

  // Listen for newly created tasks
  useEffect(() => {
    const handleTaskCreated = (newTask) => {
      setTasks((prevTasks) => {
        const alreadyExists = prevTasks.some(
          (task) => task._id === newTask._id,
        );

        if (alreadyExists) {
          return prevTasks;
        }

        return [...prevTasks, newTask];
      });
    };

    socket.on("taskCreated", handleTaskCreated);

    return () => {
      socket.off("taskCreated", handleTaskCreated);
    };
  }, []);

  // Listen for updated tasks
  useEffect(() => {
    const handleTaskUpdated = (updatedTask) => {
      if (!updatedTask?._id) return;

      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === updatedTask._id ? updatedTask : task,
        ),
      );
    };

    socket.on("taskUpdated", handleTaskUpdated);

    return () => {
      socket.off("taskUpdated", handleTaskUpdated);
    };
  }, []);

  // Listen for deleted tasks
  useEffect(() => {
    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== taskId));
    };

    socket.on("taskDeleted", handleTaskDeleted);

    return () => {
      socket.off("taskDeleted", handleTaskDeleted);
    };
  }, []);

  // Create task
  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setTaskError("Task title is required");
      return;
    }

    try {
      setTaskLoading(true);
      setTaskError("");

      await api.post(`/tasks/project/${projectId}`, {
        title,
        description,
        assignedTo: assignedTo || null,
        priority,
        dueDate: dueDate || null,
      });

      setTitle("");
      setDescription("");
      setAssignedTo("");
      setPriority("medium");
      setDueDate("");
    } catch (error) {
      console.error("Create task error:", error);

      setTaskError(error.response?.data?.message || "Failed to create task.");
    } finally {
      setTaskLoading(false);
    }
  };

  // Edit task
  const handleEditTask = async (
    taskId,
    title,
    description,
    assignedTo,
    priority,
    dueDate,
  ) => {
    try {
      const response = await api.patch(`/tasks/${taskId}`, {
        title,
        description,
        assignedTo: assignedTo || null,
        priority,
        dueDate: dueDate || null,
      });

      const updatedTask = response.data.task;

      setTasks((prevTasks) =>
        prevTasks.map((task) => (task._id === taskId ? updatedTask : task)),
      );

      return updatedTask;
    } catch (error) {
      console.error("Update task error:", error);
      throw error;
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);

      setTasks((prevTasks) => prevTasks.filter((task) => task._id !== taskId));
    } catch (error) {
      console.error("Delete task error:", error);
    }
  };

  // Change task status
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await api.patch(`/tasks/${taskId}`, {
        status: newStatus,
      });

      const updatedTask = response.data.task;

      setTasks((prevTasks) =>
        prevTasks.map((task) => (task._id === taskId ? updatedTask : task)),
      );
    } catch (error) {
      console.error("Update task status error:", error);
    }
  };

  // Drag start
const handleDragStart = (event) => {
  const draggedTask = tasks.find(
    (task) => task._id === event.active.id
  );

  setActiveTask(draggedTask || null);
};

  // Drag cancel
  const handleDragCancel = () => {
    setActiveTask(null);
  };

  // Drag end
  const handleDragEnd = async ({ active, over }) => {

    if (!over) {
      setActiveTask(null);
      return;
    }

    const activeId = active.id;
    const overId = over.id;

    const draggedTask = tasks.find((task) => task._id === activeId);

    if (!draggedTask) {
      setActiveTask(null);
      return;
    }

    const statusColumns = {
      todo: "todo",
      "in-progress": "in-progress",
      review: "review",
      done: "done",
    };

    let newStatus = over.data.current?.status || statusColumns[overId];
    if (!newStatus) {
      const overTask = tasks.find((task) => task._id === overId);

      if (!overTask) {
        setActiveTask(null);
        return;
      }

      newStatus = overTask.status;
    }

    const columnTasks = tasks
      .filter((task) => task.status === newStatus)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    // Reorder within the same column
    if (draggedTask.status === newStatus) {
      const oldIndex = columnTasks.findIndex((task) => task._id === activeId);

      const newIndex = columnTasks.findIndex((task) => task._id === overId);

      if (newIndex === -1 || oldIndex === newIndex) {
        setActiveTask(null);
        return;
      }

      const reorderedTasks = arrayMove(columnTasks, oldIndex, newIndex);

      const updatedOrders = reorderedTasks.map((task, index) => ({
        ...task,
        order: index,
      }));

      setTasks((prevTasks) => {
        const otherTasks = prevTasks.filter(
          (task) => task.status !== newStatus,
        );

        return [...otherTasks, ...updatedOrders];
      });

      try {
        await Promise.all(
          updatedOrders.map((task) =>
            api.patch(`/tasks/${task._id}/position`, {
              status: newStatus,
              order: task.order,
            }),
          ),
        );
      } catch (error) {
        console.error("Reorder error:", error);
        fetchProjectData();
      }

      setActiveTask(null);
      return;
    }

    // Move task to another column
    const newOrder = columnTasks.length;

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === activeId
          ? {
              ...task,
              status: newStatus,
              order: newOrder,
            }
          : task,
      ),
    );

    try {
      await api.patch(`/tasks/${activeId}/position`, {
        status: newStatus,
        order: newOrder,
      });
    } catch (error) {
      console.error("Move task error:", error);
      fetchProjectData();
    }

    setActiveTask(null);
  };

  // Tasks grouped by status
  const todoTasks = tasks.filter((task) => task.status === "todo");

  const inProgressTasks = tasks.filter((task) => task.status === "in-progress");

  const reviewTasks = tasks.filter((task) => task.status === "review");

  const doneTasks = tasks.filter((task) => task.status === "done");

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#09090F]">
        <Navbar />

        <main className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11111B] px-6 py-5 text-sm font-medium text-slate-300">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
            Loading project...
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col bg-[#09090F]">
        <Navbar />

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start px-6 py-16 sm:px-8">
          <h1 className="text-2xl font-semibold text-white">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm text-red-400">{error}</p>

          <Link
            to="/projects"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            Back to Projects
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  if (!project) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F]">
      <Navbar />

      <main className="flex-1">
        {/* Project Header */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute -top-40 right-0 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-6 py-12 sm:px-8">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
            >
              <ArrowLeft size={16} />
              Back to Projects
            </Link>

            <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
                  <FolderKanban size={17} />
                  Project workspace
                </div>

                <h1 className="mt-3 wrap-break-word text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {project.name}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                  {project.description ||
                    "No description provided for this project."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="rounded-xl border border-white/10 bg-[#11111B] px-4 py-3">
                  <p className="text-xs text-slate-500">Total tasks</p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {tasks.length}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#11111B] px-4 py-3">
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="mt-1 text-xl font-bold text-emerald-400">
                    {doneTasks.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Project Information */}
        <section className="mx-auto max-w-7xl px-6 pt-10 sm:px-8">
          <div className="rounded-2xl border border-white/10 bg-[#11111B] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                <Layers3 size={21} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Project Details
                </h2>
                <p className="text-sm text-slate-500">
                  Information about this project
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Created by
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-200">
                  <UserRound size={16} className="text-violet-400" />
                  {project.createdBy?.name || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Workspace
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-200">
                  <FolderKanban size={16} className="text-violet-400" />
                  {project.workspace?.name || "Unknown"}
                </p>

                <Link
                  to={`/workspaces/${project.workspace?._id}`}
                  className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
                >
                  View Workspace Details
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Create Task */}
        <section className="mx-auto max-w-7xl px-6 pt-8 sm:px-8">
          <div className="rounded-2xl border border-white/10 bg-[#11111B] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                <Plus size={21} />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-white">
                  Create Task
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a task to this project.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateTask} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Task title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task title"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the task..."
                  rows="3"
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Priority
                  </label>

                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Due date
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090F] py-3 pl-11 pr-4 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Assign to
                </label>

                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090F] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                >
                  <option value="">Unassigned</option>

                  {workspaceMembers.map((member) => (
                    <option key={member.user._id} value={member.user._id}>
                      {member.user.name}
                    </option>
                  ))}
                </select>
              </div>

              {taskError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {taskError}
                </p>
              )}

              <button
                type="submit"
                disabled={taskLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 hover:shadow-violet-700/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />
                {taskLoading ? "Creating..." : "Create Task"}
              </button>
            </form>
          </div>
        </section>

        {/* Kanban Board */}
        <section className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-violet-400">
                Task management
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Project Board
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Drag tasks between columns to update their status.
              </p>
            </div>

            <p className="text-sm text-slate-500">
              {tasks.length} total {tasks.length === 1 ? "task" : "tasks"}
            </p>
          </div>

          {tasks.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-[#11111B] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <FolderKanban size={27} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                No tasks yet
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Create your first task to get your project moving.
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                {/* To Do */}
                <BoardColumn id="todo" title="To Do" tasks={todoTasks}>
                  <SortableContext items={todoTasks.map((task) => task._id)}>
                    <div className="space-y-4">
                      {todoTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          workspaceMembers={workspaceMembers}
                          handleStatusChange={handleStatusChange}
                          handleDeleteTask={handleDeleteTask}
                          handleEditTask={handleEditTask}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </BoardColumn>

                {/* In Progress */}
                <BoardColumn
                  id="in-progress"
                  title="In Progress"
                  tasks={inProgressTasks}
                >
                  <SortableContext
                    items={inProgressTasks.map((task) => task._id)}
                  >
                    <div className="space-y-4">
                      {inProgressTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          workspaceMembers={workspaceMembers}
                          handleStatusChange={handleStatusChange}
                          handleDeleteTask={handleDeleteTask}
                          handleEditTask={handleEditTask}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </BoardColumn>

                {/* Review */}
                <BoardColumn id="review" title="Review" tasks={reviewTasks}>
                  <SortableContext items={reviewTasks.map((task) => task._id)}>
                    <div className="space-y-4">
                      {reviewTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          workspaceMembers={workspaceMembers}
                          handleStatusChange={handleStatusChange}
                          handleDeleteTask={handleDeleteTask}
                          handleEditTask={handleEditTask}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </BoardColumn>

                {/* Done */}
                <BoardColumn id="done" title="Done" tasks={doneTasks}>
                  <SortableContext items={doneTasks.map((task) => task._id)}>
                    <div className="space-y-4">
                      {doneTasks.map((task) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          workspaceMembers={workspaceMembers}
                          handleStatusChange={handleStatusChange}
                          handleDeleteTask={handleDeleteTask}
                          handleEditTask={handleEditTask}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </BoardColumn>
              </div>

              {/* Drag Preview */}
              <DragOverlay>
                {activeTask ? (
                  <div className="rotate-2 rounded-xl border border-violet-500/30 bg-[#171421] p-5 shadow-2xl shadow-black/40">
                    <h3 className="font-semibold text-white">
                      {activeTask.title}
                    </h3>

                    {activeTask.description && (
                      <p className="mt-2 text-sm text-slate-400">
                        {activeTask.description}
                      </p>
                    )}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
