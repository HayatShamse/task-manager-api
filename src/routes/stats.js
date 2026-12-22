import express from "express";
import db from "../lib/store.js";

const router = express.Router();

// GET API statistics
router.get("/", (req, res) => {
  const totalProjects = db.projects.length;
  const totalTasks = db.tasks.length;

  // Count tasks by status
  const byStatus = {
    open: db.tasks.filter(
      (task) => task.status === "open"
    ).length,

    in_progress: db.tasks.filter(
      (task) => task.status === "in_progress"
    ).length,

    done: db.tasks.filter(
      (task) => task.status === "done"
    ).length
  };

  // Count tasks by priority
  const byPriority = {
    low: db.tasks.filter(
      (task) => task.priority === "low"
    ).length,

    medium: db.tasks.filter(
      (task) => task.priority === "medium"
    ).length,

    high: db.tasks.filter(
      (task) => task.priority === "high"
    ).length
  };

  // Count overdue tasks
  const today = new Date().toISOString().slice(0, 10);

  const overdue = db.tasks.filter(
    (task) =>
      task.dueDate &&
      task.dueDate < today &&
      task.status !== "done"
  ).length;

  // Calculate completion rate
  const completionRate = totalTasks === 0
    ? 0
    : Number(
        ((byStatus.done / totalTasks) * 100).toFixed(2)
      );

  res.json({
    totalProjects,
    totalTasks,
    byStatus,
    byPriority,
    overdue,
    completionRate
  });
});

export default router;