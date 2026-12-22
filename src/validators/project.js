export function validateProjectName(name) {
  const errors = [];

  if (typeof name !== "string") {
    errors.push("Project name is required and must be a string.");
  } else {
    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      errors.push("Project name must be between 2 and 50 characters.");
    }
  }

  return errors;
}

// Validate project creation
export function checkCreateProject(req) {
  return validateProjectName(req.body?.name);
}

// Validate project update
export function checkUpdateProject(req) {
  const errors = [];

  if (!Object.prototype.hasOwnProperty.call(req.body || {}, "name")) {
    errors.push("Name is required when updating a project.");
  } else {
    errors.push(...validateProjectName(req.body.name));
  }

  return errors;
}