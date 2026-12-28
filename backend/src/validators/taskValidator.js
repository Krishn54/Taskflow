const { z } = require("zod");
const createTaskSchema = z.object({
  title: z.string().trim().min(1, { message: "Task title is required" }),
  description: z.string().trim().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assignedTo: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, {
      message: "Invalid assigned user ID",
    })
    .nullable()
    .optional(),
  dueDate: z.string().nullable().optional(),
});
const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Task title is required" })
    .optional(),
  description: z.string().trim().optional(),
  assignedTo: z
    .union([
      z.string().regex(/^[0-9a-fA-F]{24}$/, {
        message: "Invalid assigned user ID",
      }),
      z.literal(""),
      z.null(),
    ])
    .optional(),
  status: z.enum(["todo", "in-progress", "review", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().nullable().optional(),
});

module.exports = { createTaskSchema, updateTaskSchema };
