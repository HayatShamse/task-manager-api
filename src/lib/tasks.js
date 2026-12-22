import HttpError from "../errors.js";

const validStatuses = ["open", "in_progress", "done"];
const validPriorities = ["low", "medium", "high"];

const priorityRank = {
  low: 1,
  medium: 2,
  high: 3
};

// Calculate whether a task is overdue
function isOverdue(task) {
  if (!task.dueDate || task.status === "done") {
    return false;
  }

  const today = new Date().toISOString().slice(0, 10);

  return task.dueDate < today;
}

// Validate query parameters
function validateTaskQuery(query) {
  const errors = [];

  if (
    query.status &&
    !validStatuses.includes(query.status)
  ) {
    errors.push({
      field: "status",
      message: "Status must be open, in_progress, or done."
    });
  }

  if (
    query.priority &&
    !validPriorities.includes(query.priority)
  ) {
    errors.push({
      field: "priority",
      message: "Priority must be low, medium, or high."
    });
  }

  if (
    query.overdue !== undefined &&
    query.overdue !== "true"
  ) {
    errors.push({
      field: "overdue",
      message: "Overdue must be true."
    });
  }

  const sortField = query.sort?.replace("-", "");

  if (
    sortField &&
    !["createdAt", "dueDate", "priority"].includes(sortField)
  ) {
    errors.push({
      field: "sort",
      message: "Sort must be createdAt, dueDate, or priority."
    });
  }

  const page = query.page === undefined
    ? 1
    : Number(query.page);

  if (!Number.isInteger(page) || page < 1) {
    errors.push({
      field: "page",
      message: "Page must be a whole number of 1 or more."
    });
  }

  const limit = query.limit === undefined
    ? 10
    : Number(query.limit);

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    errors.push({
      field: "limit",
      message: "Limit must be a whole number from 1 to 50."
    });
  }

  if (errors.length > 0) {
    throw new HttpError(
      400,
      "Validation failed",
      errors
    );
  }

  return { page, limit };
}

// Filter, search, sort and paginate tasks
export function listTasks(tasks, query) {
  const { page, limit } = validateTaskQuery(query);

  let results = [...tasks];

  // Filter by status
  if (query.status) {
    results = results.filter(
      (task) => task.status === query.status
    );
  }

  // Filter by priority
  if (query.priority) {
    results = results.filter(
      (task) => task.priority === query.priority
    );
  }

  // Filter by tag
  if (query.tag) {
    results = results.filter(
      (task) => task.tags.includes(query.tag.toLowerCase())
    );
  }

  // Filter overdue tasks
  if (query.overdue === "true") {
    results = results.filter(isOverdue);
  }

  // Search task titles
  if (query.q) {
    const searchText = query.q.toLowerCase();

    results = results.filter(
      (task) => task.title.toLowerCase().includes(searchText)
    );
  }

  // Sort tasks
  if (query.sort) {
    const descending = query.sort.startsWith("-");
    const field = descending
      ? query.sort.slice(1)
      : query.sort;

    results.sort((a, b) => {
      // Tasks without due dates always go last
      if (field === "dueDate") {
        if (!a.dueDate && b.dueDate) return 1;
        if (a.dueDate && !b.dueDate) return -1;
      }

      let comparison = 0;

      if (field === "priority") {
        comparison =
          priorityRank[a.priority] - priorityRank[b.priority];
      } else {
        comparison = String(a[field] || "").localeCompare(
          String(b[field] || "")
        );
      }

      if (comparison !== 0) {
        return descending ? -comparison : comparison;
      }

      // Keep ties in ID order
      return Number(a.id) - Number(b.id);
    });
  }

  // Total before pagination
  const total = results.length;

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);

  const start = (page - 1) * limit;

  const data = results
    .slice(start, start + limit)
    .map((task) => ({
      ...task,
      overdue: isOverdue(task)
    }));

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages
    }
  };
}