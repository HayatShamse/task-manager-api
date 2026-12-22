import express from "express";
import HttpError from "../errors.js";
import validate from "../middleware/validate.js";
import requireKey from "../middleware/requireKey.js";

import {
  validateTask,
  validateStatusTransition
} from "../validators/task.js";

import { listTasks } from "../lib/tasks.js";
import db from "../lib/store.js";
import { saveDatabase } from "../db.js";

const router = express.Router();

// Find a task by ID
router.param("taskId", (req, res, next, id) => {
  const task = db.tasks.find((item) => item.id === id);

  if (!task) {
    return next(new HttpError(404, "Task not found"));
  }

  req.task = task;
  next();
});

function checkUpdateTask(req) {
  return validateTask(req.body || {}, true);
}

// GET all tasks with filtering, searching, sorting and pagination
router.get("/", (req, res, next) => {
  try {
    const result = listTasks(db.tasks, req.query);

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET one task
router.get("/:taskId", (req, res) => {
  res.json(req.task);
});

// PATCH one task
router.patch(
  "/:taskId",
  validate(checkUpdateTask),
  async (req, res, next) => {
    try {
      const updates = req.body || {};

      // Check status transition
      if (Object.hasOwn(updates, "status")) {
        const isAllowed = validateStatusTransition(
          req.task.status,
          updates.status
        );

        if (!isAllowed) {
          throw new HttpError(
            409,
            "Invalid status transition"
          );
        }
      }

      // Update title
      if (Object.hasOwn(updates, "title")) {
        req.task.title = updates.title.trim();
      }

      // Update description
      if (Object.hasOwn(updates, "description")) {
        req.task.description = updates.description;
      }

      // Update priority
      if (Object.hasOwn(updates, "priority")) {
        req.task.priority = updates.priority;
      }

      // Update due date
      if (Object.hasOwn(updates, "dueDate")) {
        req.task.dueDate = updates.dueDate;
      }

      // Update tags
      if (Object.hasOwn(updates, "tags")) {
        req.task.tags = [
          ...new Set(
            updates.tags.map((tag) => tag.trim().toLowerCase())
          )
        ];
      }

      // Update status and completedAt
      if (Object.hasOwn(updates, "status")) {
        req.task.status = updates.status;

        if (updates.status === "done") {
          req.task.completedAt = new Date().toISOString();
        } else {
          req.task.completedAt = null;
        }
      }

      req.task.updatedAt = new Date().toISOString();

      await saveDatabase();

      res.json(req.task);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE one task (protected)
router.delete("/:taskId", requireKey, async (req, res, next) => {
  try {
    db.tasks = db.tasks.filter(
      (task) => task.id !== req.task.id
    );

    await saveDatabase();

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;