require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const http = require("http");

const app = require("../src/app");
const connectTestDB = require("../src/config/testDB");

const { initializeSocket } = require("../src/socket/socket");

const Workspace = require("../src/models/Workspace");
const Project = require("../src/models/Project");
const Task = require("../src/models/Task");
const Activity = require("../src/models/Activity");

const testUserId = new mongoose.Types.ObjectId().toString();
const token = jwt.sign({ userId: testUserId }, process.env.JWT_SECRET);

const workspaceId = new mongoose.Types.ObjectId();
const projectId = new mongoose.Types.ObjectId();

const server = http.createServer(app);
const io = initializeSocket(server);

beforeAll(async () => {
  await connectTestDB();
  await Workspace.create({
    _id: workspaceId,
    name: "Task Test Workspace",
    owner: testUserId,
    members: [{ user: testUserId, role: "owner" }],
  });
  await Project.create({
    _id: projectId,
    name: "Task Test Project",
    workspace: workspaceId,
    createdBy: testUserId,
  });
});

describe("POST /api/tasks/project/:projectId", () => {
  test("should create a task successfully", async () => {
    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Test automated Task",
        description: "Testing task creation",
        priority: "high",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe("Task created successfully");
    expect(response.body.task.title).toBe("Test automated Task");
    expect(response.body.task.priority).toBe("high");
    expect(response.body.task.status).toBe("todo");
    expect(response.body.task.createdBy).toBe(testUserId);
  });
  test("should reject task creation without title", async () => {
    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        description: "Task without title",
        priority: "high",
      });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Validation failed");
  });
  test("should reject task with invalid priority", async () => {
    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Invalid priority task",
        priority: "critical",
      });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Validation failed");
  });
  test("should reject task creation by non-workspace member", async () => {
    const anotherUserId = new mongoose.Types.ObjectId().toString();
    const anotherToken = jwt.sign(
      { userId: anotherUserId },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${anotherToken}`)
      .send({
        title: "Unauthorized task",
      });

    expect(response.statusCode).toBe(403);
    expect(response.body.message).toBe(
      "You are not a member of this workspace",
    );
  });
  test("should return 404 if project does not exist", async () => {
    const invalidProjectId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/tasks/project/${invalidProjectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Task for missing project",
      });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Project not found");
  });
  test("should return 404 if workspace does not exist", async () => {
    const missingWorkspaceId = new mongoose.Types.ObjectId();
    const projectWithoutWorkspace = await Project.create({
      name: "Project with missing workspace",
      workspace: missingWorkspaceId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .post(`/api/tasks/project/${projectWithoutWorkspace._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Test missing workspace",
      });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Workspace not found");

    await Project.deleteOne({ _id: projectWithoutWorkspace._id });
  });
  test("should return 404 if assigned user does not exist", async () => {
    const missingUserId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Task with invalid user",
        assignedTo: missingUserId.toString(),
      });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Assigned user not found");
  });
  test("should reject assigning task to a non-workspace member", async () => {
    const anotherUserId = new mongoose.Types.ObjectId();

    const User = require("../src/models/User");
    await User.create({
      _id: anotherUserId,
      name: "External Test User",
      email: `external-${anotherUserId}@test.com`,
      password: "test-password ",
    });
    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Task with external assignee",
        assignedTo: anotherUserId.toString(),
      });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe(
      "Assigned user is not a workspace member",
    );

    await User.deleteOne({ _id: anotherUserId });
  });
  test("should create a task with a due date", async () => {
    const dueDate = "2027-01-15T10:00:00.000Z";

    const response = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Task with due date",
        dueDate,
      });
    expect(response.statusCode).toBe(201);
    expect(new Date(response.body.task.dueDate).toISOString()).toBe(dueDate);
  });
});
describe("PATCH /api/tasks/:taskId", () => {
  test("should update task title successfully", async () => {
    const task = await Task.create({
      title: "Old Task Title",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated Task Title" });
    expect(response.statusCode).toBe(200);
    expect(response.body.task.title).toBe("Updated Task Title");
  });
  test("should reject an invalid status", async () => {
    const task = await Task.create({
      title: "Task for invalid status test",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "completed" });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Validation failed");
  });
  test("should return 404 if task does not exist", async () => {
    const missingTaskId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .patch(`/api/tasks/${missingTaskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Updated title" });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Task not found");
  });
  test("should reject updating task without authentication", async () => {
    const task = await Task.create({
      title: "Protected Task",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .send({ title: "Unauthorized Update" });
    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Not authorized. No token provided.");
  });
  test("should reject update from non-workspace member", async () => {
    const task = await Task.create({
      title: "Protected Workspace Task",
      project: projectId,
      createdBy: testUserId,
    });
    const outsiderId = new mongoose.Types.ObjectId().toString();
    const outsiderToken = jwt.sign(
      { userId: outsiderId },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${outsiderToken}`)
      .send({ title: "Unauthorized Update" });
    expect(response.statusCode).toBe(403);
    expect(response.body.message).toBe(
      "You are not a member of this workspace",
    );
  });
  test("should unassign a task successfully", async () => {
    const task = await Task.create({
      title: "Assigned Task",
      project: projectId,
      createdBy: testUserId,
      assignedTo: testUserId,
    });
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedTo: null });
    expect(response.statusCode).toBe(200);
    expect(response.body.task.assignedTo).toBeNull();
  });
  test("should reject an invalid assignedTo ID", async () => {
    const task = await Task.create({
      title: "Task for invalid assignee test",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedTo: "invalid-id" });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Validation failed");
  });
  test("should return 404 if assigned user does not exist", async () => {
    const task = await Task.create({
      title: "Task for missing user tes3 t",
      project: projectId,
      createdBy: testUserId,
    });
    const missingUserId = new mongoose.Types.ObjectId().toString();
    const response = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedTo: missingUserId });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Assigned user not found");
  });
});
describe("DELETE /api/tasks/:taskId", () => {
  test("should delete a task successfully", async () => {
    const task = await Task.create({
      title: "Task to delete",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .delete(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(200);
    const deletedTask = await Task.findById(task._id);
    expect(deletedTask).toBeNull();
  });
  test("should reject deletion by a regular workspace member", async () => {
    const task = await Task.create({
      title: "Member Protected Task",
      project: projectId,
      createdBy: testUserId,
    });
    const memberId = new mongoose.Types.ObjectId();
    await Workspace.updateOne(
      { _id: workspaceId },
      { $push: { members: { user: memberId, role: "member" } } },
    );
    const memberToken = jwt.sign(
      { userId: memberId.toString() },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .delete(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${memberToken}`);
    expect(response.statusCode).toBe(403);
    const existingTask = await Task.findById(task._id);
    expect(existingTask).not.toBeNull();
  });
  test("should reject deletion without authentication", async () => {
    const task = await Task.create({
      title: "Unauthenticated Task",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app).delete(`/api/tasks/${task._id}`);
    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Not authorized. No token provided.");
  });
  test("should return 404 if task does not exist", async () => {
    const missingTaskId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .delete(`/api/tasks/${missingTaskId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Task not found");
  });
  test("should allow admin to delete a task", async () => {
    const task = await Task.create({
      title: "Admin Delete Test",
      project: projectId,
      createdBy: testUserId,
    });
    const adminId = new mongoose.Types.ObjectId();
    await Workspace.updateOne(
      { _id: workspaceId },
      { $push: { members: { user: adminId, role: "admin" } } },
    );
    const adminToken = jwt.sign(
      { userId: adminId.toString() },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .delete(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(response.statusCode).toBe(200);
    const deletedTask = await Task.findById(task._id);
    expect(deletedTask).toBeNull();
  });
});
describe("GET /api/tasks/:taskId", () => {
  test("should fetch a task successfully", async () => {
    const task = await Task.create({
      title: "Fetch Task Test",
      description: "Testing single task retrieval",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app)
      .get(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(200);
    expect(response.body.task.title).toBe("Fetch Task Test");
  });
  test("should return 404 if task does not exist", async () => {
    const missingTaskId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .get(`/api/tasks/${missingTaskId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Task not found");
  });
  test("should reject fetching task without authentication", async () => {
    const task = await Task.create({
      title: "Protected Fetch Test",
      project: projectId,
      createdBy: testUserId,
    });
    const response = await request(app).get(`/api/tasks/${task._id}`);
    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Not authorized. No token provided.");
  });
  test("should reject fetching task by non-workspace member", async () => {
    const task = await Task.create({
      title: "Private Workspace Test",
      project: projectId,
      createdBy: testUserId,
    });
    const outsiderId = new mongoose.Types.ObjectId().toString();
    const outsiderToken = jwt.sign(
      { userId: outsiderId },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .get(`/api/tasks/${task._id}`)
      .set("Authorization", `Bearer ${outsiderToken}`);
    expect(response.statusCode).toBe(403);
    expect(response.body.message).toBe(
      "You are not a member of this workspace",
    );
  });
});
describe("GET /api/tasks/project/:projectId", () => {
  test("should fetch all tasks for a project", async () => {
    await Task.create([
      {
        title: "First Project Task",
        project: projectId,
        createdBy: testUserId,
      },
      {
        title: "Second Project Task",
        project: projectId,
        createdBy: testUserId,
      },
    ]);
    const response = await request(app)
      .get(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(200);
    expect(response.body.tasks.length).toBeGreaterThanOrEqual(2);
  });
  test("should reject fetching project without authentication", async () => {
    const response = await request(app).get(`/api/tasks/project/${projectId}`);
    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Not authorized. No token provided.");
  });
  test("should return 404 if project does not exist", async () => {
    const missingProjectId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .get(`/api/tasks/project/${missingProjectId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Project not found");
  });
  test("should reject fetching tasks by non-workspace member", async () => {
    const outsiderId = new mongoose.Types.ObjectId().toString();
    const outsiderToken = jwt.sign(
      { userId: outsiderId },
      process.env.JWT_SECRET,
    );
    const response = await request(app)
      .get(`/api/tasks/project/${projectId}`)
      .set("Authorization", `Bearer ${outsiderToken}`);
    expect(response.statusCode).toBe(403);
    expect(response.body.message).toBe(
      "You are not a member of this workspace",
    );
  });
  test("should reject an invalid project ID", async () => {
    const response = await request(app)
      .get(`/api/tasks/project/invalid-id`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.statusCode).toBe(400);
  });
});
afterAll(async () => {
  await Task.deleteMany({ project: projectId });
  await Activity.deleteMany({ user: testUserId });
  await Project.deleteMany({ _id: projectId });
  await Workspace.deleteMany({ _id: workspaceId });

  io.close();
  await mongoose.connection.close();
});
