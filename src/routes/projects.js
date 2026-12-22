import express from "express";
import HttpError from "../errors.js";
import validate from "../middleware/validate.js";
import requireKey from "../middleware/requireKey.js";

import {
  checkCreateProject,
  checkUpdateProject
} from "../validators/project.js";

import projectTasksRouter from "./projectTasks.js";
import db from "../lib/store.js";
import { saveDatabase } from "../db.js";

const router = express.Router();

// Load a project by ID
router.param("projectId", (req, res, next, id) => {
  const project = db.projects.find((item) => item.id === id);

  if (!project) {
    return next(new HttpError(404, "Project not found"));
  }

  req.project = project;
  next();
});

// Nested tasks routes
router.use("/:projectId/tasks", projectTasksRouter);

// GET all projects
router.get("/", (req, res) => {
  res.json(db.projects);
});

// POST a new project
router.post(
  "/",
  validate(checkCreateProject),
  async (req, res, next) => {
    try {
      const name = req.body.name.trim();

      const exists = db.projects.some(
        (project) =>
          project.name.toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        throw new HttpError(
          409,
          "A project with this name already exists"
        );
      }

      const now = new Date().toISOString();

      const project = {
        id: String(db.nextProjectId++),
        name,
        createdAt: now,
        updatedAt: now
      };

      db.projects.push(project);

      await saveDatabase();

      res.location("/projects/" + project.id);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  }
);

// GET one project with task counts
router.get("/:projectId", (req, res) => {
  const projectTasks = db.tasks.filter(
    (task) => task.projectId === req.project.id
  );

  const taskCounts = {
    total: projectTasks.length,
    open: projectTasks.filter(
      (task) => task.status === "open"
    ).length,
    in_progress: projectTasks.filter(
      (task) => task.status === "in_progress"
    ).length,
    done: projectTasks.filter(
      (task) => task.status === "done"
    ).length
  };

  res.json({
    ...req.project,
    taskCounts
  });
});

// PATCH project
router.patch(
  "/:projectId",
  validate(checkUpdateProject),
  async (req, res, next) => {
    try {
      const name = req.body.name.trim();

      const exists = db.projects.some(
        (project) =>
          project.id !== req.project.id &&
          project.name.toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        throw new HttpError(
          409,
          "A project with this name already exists"
        );
      }

      req.project.name = name;
      req.project.updatedAt = new Date().toISOString();

      await saveDatabase();

      res.json(req.project);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE one project (protected)
router.delete(
  "/:projectId",
  requireKey,
  async (req, res, next) => {
    try {
      const projectTasks = db.tasks.filter(
        (task) => task.projectId === req.project.id
      );

      if (
        projectTasks.length > 0 &&
        req.query.force !== "true"
      ) {
        throw new HttpError(
          409,
          "Project has tasks. Use ?force=true to delete it."
        );
      }

      db.projects = db.projects.filter(
        (project) => project.id !== req.project.id
      );

      db.tasks = db.tasks.filter(
        (task) => task.projectId !== req.project.id
      );

      await saveDatabase();

      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

export default router;