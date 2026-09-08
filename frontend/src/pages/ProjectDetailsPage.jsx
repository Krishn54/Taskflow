import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

import { arrayMove } from "@dnd-kit/sortable";
import { SortableContext } from "@dnd-kit/sortable";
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
  })
);

const fetchProjectData = async () => {
try {
setLoading(true);
setError("");


  const [projectResponse, tasksResponse] = await Promise.all([
    api.get(`/projects/${projectId}`),
    api.get(`/tasks/project/${projectId}`)
  ]);
  setProject(projectResponse.data.project);
const workspaceId =
  projectResponse.data.project.workspace._id;

console.log("Workspace ID:", workspaceId);

setTasks(tasksResponse.data.tasks || []);

const workspaceResponse = await api.get(
  `/workspaces/${workspaceId}`
);

setWorkspaceMembers(
  workspaceResponse.data.workspace.members
);

console.log("Joining workspace:", workspaceId);

} catch (error) {
  console.error("Project fetch error:", error);

  setError(
    error.response?.data?.message ||
    "Failed to load project."
  );
} finally {
  setLoading(false);
}


};
useEffect(() => {
  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  return () => {
    socket.off("connect");
  };
}, []);
useEffect(() => {
fetchProjectData();
}, [projectId]);
useEffect(() => {
  if (!project?.workspace?._id) return;

  console.log(
    "Joining workspace:",
    project.workspace._id
  );

  socket.emit(
    "joinWorkspace",
    project.workspace._id
  );
}, [project]);
useEffect(() => {
  const handleTaskCreated = (newTask) => {
    setTasks((prevTasks) => {
      const alreadyExists = prevTasks.some(
        (task) => task._id === newTask._id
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
useEffect(() => {
  const handleTaskUpdated = (updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === updatedTask._id
          ? updatedTask
          : task
      )
    );
  };

  socket.on("taskUpdated", handleTaskUpdated);

  return () => {
    socket.off("taskUpdated", handleTaskUpdated);
  };
}, []);
const handleCreateTask = async (e) => {
e.preventDefault();


if (!title.trim()) {
  setTaskError("Task title is required");
  return;
}

try {
  setTaskLoading(true);
  setTaskError("");

  await api.post(
  `/tasks/project/${projectId}`,
  {
    title,
    description,
    assignedTo: assignedTo || null,
    priority,
    dueDate: dueDate || null
  }
);


  setTitle("");
  setDescription("");
  setAssignedTo("");
  setPriority("medium");
  setDueDate("");

} catch (error) {
  console.error("Create task error:", error);

  setTaskError(
    error.response?.data?.message ||
    "Failed to create task."
  );
} finally {
  setTaskLoading(false);
}


};
const handleEditTask = async (
  taskId,
  title,
  description,
  assignedTo,
  priority,
  dueDate
) => {
  try {
    await api.patch(`/tasks/${taskId}`, {
      title,
      description,
      assignedTo: assignedTo || null,
      priority,
      dueDate: dueDate || null
    });
    
  } catch (error) {
    console.error("Update task error:", error);
  }
};
const handleDeleteTask = async (taskId) => {
  try {
    await api.delete(`/tasks/${taskId}`);

    setTasks((prevTasks) =>
      prevTasks.filter((task) => task._id !== taskId)
    );
  } catch (error) {
    console.error("Delete task error:", error);
  }
};
const handleStatusChange = async (taskId, newStatus) => {
  try {
    const response = await api.patch(`/tasks/${taskId}`, {
      status: newStatus
    });
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task._id === taskId
          ? { ...task, status: newStatus }
          : task
      )
    );
  } catch (error) {
    console.error("Update task status error:", error);
  }
};
const handleDragStart = ({ active }) => {
  const task = tasks.find(
    (task) => task._id === active.id
  );

  setActiveTask(task);
};
const handleDragCancel = () => {
  setActiveTask(null);
};
const handleDragEnd = async ({ active, over }) => {
  if (!over) {
  setActiveTask(null);
  return;
}

  const activeId = active.id;
  const overId = over.id;

  const activeTask = tasks.find(
    (task) => task._id === activeId
  );

  if (!activeTask) {
  setActiveTask(null);
  return;
}

  const statusColumns = {
    todo: "todo",
    "in-progress": "in-progress",
    review: "review",
    done: "done",
  };

  // Find the target status
  let newStatus = statusColumns[overId];

  if (!newStatus) {
    const overTask = tasks.find(
      (task) => task._id === overId
    );

    if (!overTask) {
      setActiveTask(null);
      return;
    }

    newStatus = overTask.status;
  }

  // Get tasks in the target column
  const columnTasks = tasks
    .filter((task) => task.status === newStatus)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Moving inside the same column
  if (activeTask.status === newStatus) {
    const oldIndex = columnTasks.findIndex(
      (task) => task._id === activeId
    );

    const newIndex = columnTasks.findIndex(
      (task) => task._id === overId
    );

if (newIndex === -1 || oldIndex === newIndex) {
  setActiveTask(null);
  return;
}
    const reorderedTasks = arrayMove(
      columnTasks,
      oldIndex,
      newIndex
    );

    // Update order numbers
    const updatedOrders = reorderedTasks.map(
      (task, index) => ({
        ...task,
        order: index,
      })
    );

    setTasks((prevTasks) => {
      const otherTasks = prevTasks.filter(
        (task) => task.status !== newStatus
      );

      return [...otherTasks, ...updatedOrders];
    });

    try {
      await Promise.all(
        updatedOrders.map((task) =>
          api.patch(`/tasks/${task._id}/position`, {
            status: newStatus,
            order: task.order,
          })
        )
      );
    } catch (error) {
      console.error("Reorder error:", error);
      fetchProjectData();
    }
    setActiveTask(null);
    return;
  }

  // Moving to another column
  const newOrder = columnTasks.length;

  setTasks((prevTasks) =>
    prevTasks.map((task) =>
      task._id === activeId
        ? {
            ...task,
            status: newStatus,
            order: newOrder,
          }
        : task
    )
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
  
};
const todoTasks = tasks.filter((task) => task.status === "todo");
const inProgressTasks = tasks.filter(
  (task) => task.status === "in-progress"
);
const reviewTasks = tasks.filter((task) => task.status === "review");
const doneTasks = tasks.filter((task) => task.status === "done");

if (loading) {
return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />


    <main className="flex flex-1 items-center justify-center">
      <p className="text-ink/60">
        Loading project...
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
        ← Back to Projects
      </Link>
    </main>

    <Footer />
  </div>
);


}

if (!project) {
return null;
}

return ( <div className="flex min-h-screen flex-col bg-paper"> <Navbar />

  <main className="flex-1">
    <section className="mx-auto max-w-6xl px-6 py-12">

      <Link
        to="/projects"
        className="text-sm font-semibold text-flow-600 hover:text-flow-700"
      >
        ← Back to Projects
      </Link>

      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {project.name}
      </h1>

      <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink/65">
        {project.description ||
          "No description provided for this project."}
      </p>

      {/* Project Details */}
      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <h2 className="text-xl font-semibold text-ink">
          Project Details
        </h2>

        <p className="mt-4 text-sm text-ink/60">
          Created by: {project.createdBy?.name || "Unknown"}
        </p>

        <p className="mt-2 text-sm text-ink/60">
          Workspace: {project.workspace?.name || "Unknown"}
        </p>
        
        <Link
          to={`/workspaces/${project.workspace?._id}`}
          className="mt-2 text-sm font-semibold text-flow-600 hover:text-flow-700"
        >
          View Workspace Details
        </Link>
      </div>

      {/* Create Task */}
      <div className="mt-8 rounded-lg border border-ink/10 bg-white p-6">
        <h2 className="text-xl font-semibold text-ink">
          Create Task
        </h2>

        <form
          onSubmit={handleCreateTask}
          className="mt-5 space-y-4"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-lg border border-ink/20 px-4 py-3 text-sm"
          />

          <textarea
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            placeholder="Task description"
            rows="3"
            className="w-full rounded-lg border border-ink/20 px-4 py-3 text-sm"
          />
<div className="grid gap-4 sm:grid-cols-2">
  <select
    value={priority}
    onChange={(e) => setPriority(e.target.value)}
    className="w-full rounded-lg border border-ink/20 bg-white px-4 py-3 text-sm"
  >
    <option value="low">Low Priority</option>
    <option value="medium">Medium Priority</option>
    <option value="high">High Priority</option>
  </select>

  <input
    type="date"
    value={dueDate}
    onChange={(e) => setDueDate(e.target.value)}
    className="w-full rounded-lg border border-ink/20 bg-white px-4 py-3 text-sm"
  />
</div>

          <select
  value={assignedTo}
  onChange={(e) => setAssignedTo(e.target.value)}
  className="w-full rounded-lg border border-ink/20 bg-white px-4 py-3 text-sm"
>
  <option value="">Unassigned</option>

  {workspaceMembers.map((member) => (
    <option
      key={member.user._id}
      value={member.user._id}
    >
      {member.user.name}
    </option>
  ))}
</select>

          {taskError && (
            <p className="text-sm text-red-500">
              {taskError}
            </p>
          )}

          <button
            type="submit"
            disabled={taskLoading}
            className="rounded-lg bg-flow-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-flow-600 disabled:opacity-50"
          >
            {taskLoading
              ? "Creating..."
              : "Create Task"}
          </button>
        </form>
      </div>

      {/* Tasks */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold text-ink">
          Tasks
        </h2>

        {tasks.length === 0 ? (
          <p className="mt-4 text-ink/60">
            No tasks yet. Create your first task!
          </p>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-4">
<DragOverlay>
  {activeTask ? (
    <div className="rounded-lg border border-ink/10 bg-white p-5 shadow-lg">
      <h3 className="font-semibold text-ink">
        {activeTask.title}
      </h3>

      {activeTask.description && (
        <p className="mt-2 text-sm text-ink/60">
          {activeTask.description}
        </p>
      )}
    </div>
  ) : null}
</DragOverlay>
<DndContext
  sensors={sensors}
  onDragStart={handleDragStart}
  onDragEnd={handleDragEnd}
  onDragCancel={handleDragCancel}
>  {/* To Do */}

  <BoardColumn id="todo" title="To Do" tasks={todoTasks}>
    <SortableContext items={todoTasks.map(task => task._id)}>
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
  <BoardColumn id="in-progress" title="In Progress" tasks={inProgressTasks}>
    <SortableContext items={inProgressTasks.map(task => task._id)}>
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
    <SortableContext items={reviewTasks.map(task => task._id)}>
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
    <SortableContext items={doneTasks.map(task => task._id)}>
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
</DndContext>
</div>
        )}
      </div>

    </section>
  </main>

  <Footer />
</div>


);
}
