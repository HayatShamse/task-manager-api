import express from "express";

import requestId from "./middleware/requestId.js";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";

import projectsRouter from "./routes/projects.js";
import tasksRouter from "./routes/tasks.js";
import statsRouter from "./routes/stats.js";

const app = express();

// Middleware
app.use(requestId);
app.use(logger);
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: Math.round(process.uptime())
  });
});

// Projects routes
app.use("/projects", projectsRouter);

// Individual task routes
app.use("/tasks", tasksRouter);

// Statistics route
app.use("/stats", statsRouter);

// Test server error
app.get("/boom", (req, res, next) => {
  next(new Error("Something went wrong"));
});

// Not found route
app.use((req, res) => {
  res.status(404).json({
    error: "Not found"
  });
});

// Central error handler
app.use(errorHandler);

export default app;