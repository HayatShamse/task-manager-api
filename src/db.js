import fs from "node:fs/promises";
import path from "node:path";

import db from "./lib/store.js";

const dataFile = process.env.DATA_FILE || "data/db.json";

// Load database from JSON file
export async function loadDatabase() {
  try {
    const filePath = path.resolve(dataFile);

    const content = await fs.readFile(filePath, "utf-8");

    const savedData = JSON.parse(content);

    db.nextProjectId = savedData.nextProjectId;
    db.nextTaskId = savedData.nextTaskId;
    db.projects = savedData.projects;
    db.tasks = savedData.tasks;

  } catch (error) {
    if (error.code === "ENOENT") {
      return;
    }

    throw error;
  }
}

// Save database to JSON file
export async function saveDatabase() {
  const filePath = path.resolve(dataFile);

  const directory = path.dirname(filePath);

  await fs.mkdir(directory, { recursive: true });

  const tempFile = filePath + ".tmp";

  const data = JSON.stringify(db, null, 2);

  await fs.writeFile(tempFile, data, "utf-8");

  await fs.rename(tempFile, filePath);
}