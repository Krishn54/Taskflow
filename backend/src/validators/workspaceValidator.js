const { z } = require("zod");

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1, { message: "Workspace name is required" }),
});

const addMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address" }),
  role: z.enum(["member", "admin"]).optional(),
});

module.exports = { createWorkspaceSchema, addMemberSchema };
