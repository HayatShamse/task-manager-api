const validPriorities = ["low", "medium", "high"];

const validStatuses = ["open", "in_progress", "done"];

const allowedTransitions = {
  open: ["in_progress"],
  in_progress: ["done", "open"],
  done: ["in_progress"]
};

// Validate task data
export function validateTask(data, isUpdate = false) {
  const errors = [];

  // Validate title
  if (!isUpdate || Object.hasOwn(data, "title")) {
    if (
      typeof data.title !== "string" ||
      data.title.trim().length === 0
    ) {
      errors.push(
        "Task title is required and must be a non-empty string."
      );
    }
  }

  // Validate description
  if (Object.hasOwn(data, "description")) {
    if (typeof data.description !== "string") {
      errors.push("Task description must be a string.");
    }
  }

  // Validate priority
  if (Object.hasOwn(data, "priority")) {
    if (!validPriorities.includes(data.priority)) {
      errors.push("Priority must be low, medium, or high.");
    }
  }

  // Validate status
  if (Object.hasOwn(data, "status")) {
    if (!validStatuses.includes(data.status)) {
      errors.push(
        "Status must be open, in_progress, or done."
      );
    }
  }

  // Validate dueDate
  if (Object.hasOwn(data, "dueDate")) {
    if (
      data.dueDate !== null &&
      (typeof data.dueDate !== "string" ||
        Number.isNaN(Date.parse(data.dueDate)))
    ) {
      errors.push("Due date must be a valid date or null.");
    }
  }

  // Validate tags
  if (Object.hasOwn(data, "tags")) {
    if (
      !Array.isArray(data.tags) ||
      !data.tags.every((tag) => typeof tag === "string")
    ) {
      errors.push("Tags must be an array of strings.");
    }
  }

  return errors;
}

// Validate task status transitions
export function validateStatusTransition(
  currentStatus,
  newStatus
) {
  if (currentStatus === newStatus) {
    return true;
  }

  return (
    allowedTransitions[currentStatus]?.includes(newStatus) ||
    false
  );
}