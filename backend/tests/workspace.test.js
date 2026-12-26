require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const app = require("../src/app");
const connectTestDB = require("../src/config/testDB");

const Workspace = require("../src/models/Workspace");

const testUserId=new mongoose.Types.ObjectId().toString();

const token=jwt.sign({ userId: testUserId }, process.env.JWT_SECRET);

beforeAll(async () => {
    if (!process.env.TEST_MONGODB_URI) {
        throw new Error("TEST_MONGODB_URI is missing");
    }
    if(!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing");
    }
    await connectTestDB();
});

describe("POST /api/workspaces", () => {
    test("should create a workspace with a valid name", async () => {
        const response = await request(app)
            .post("/api/workspaces")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "Automated Test Workspace" });

            expect(response.statusCode).toBe(201);
            expect(response.body.workspace.name).toBe("Automated Test Workspace");
            expect(response.body.workspace.owner).toBe(testUserId);
    });
    test("should reject an empty workspace name", async () => {
        const response = await request(app)
            .post("/api/workspaces")
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "" });

        expect(response.statusCode).toBe(400);
    });
    test("should reject a missing workspace name", async () => {
    const response = await request(app)
        .post("/api/workspaces")
        .set("Authorization", `Bearer ${token}`)
        .send({});

        expect(response.statusCode).toBe(400);
    });
});

afterAll(async () => {
    await Workspace.deleteMany({
        owner: testUserId,
    });
    await mongoose.connection.close();
});
