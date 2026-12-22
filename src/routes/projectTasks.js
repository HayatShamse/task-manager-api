import express from "express";
import validate from "../middleware/validate.js";
import { validateTask } from "../validators/task.js";
import { listTasks } from "../lib/tasks.js";
import db from "../lib/store.js";
import { saveDatabase } from "../db.js";

const router = express.Router({ mergeParams: true });

function checkCreateTask(req) {
  return validateTask(req.body || {});
}

// GET all tasks for a project with filtering and pagination
router.get("/", (req, res, next) => {
  try {
    const projectTasks = db.tasks.filter(
      (task) => task.projectId === req.params.projectId
    );

    const result = listTasks(projectTasks, req.query);

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST a new task
router.post("/", validate(checkCreateTask), async (req, res, next) => {
  try {
    const now = new Date().toISOString();

    const task = {
      id: String(db.nextTaskId++),
      projectId: req.params.projectId,
      title: req.body.title.trim(),
      description: req.body.description || "",
      status: "open",
      priority: req.body.priority || "medium",
      dueDate: req.body.dueDate || null,
      tags: Array.isArray(req.body.tags)
        ? [
            ...new Set(
              req.body.tags.map((tag) => tag.trim().toLowerCase())
            )
          ]
        : [],
      createdAt: now,
      updatedAt: now,
      completedAt: null
    };

    db.tasks.push(task);

    await saveDatabase();

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

export default router;