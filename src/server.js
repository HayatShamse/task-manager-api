import app from "./app.js";
import { loadDatabase } from "./db.js";

const PORT = process.env.PORT || 3000;

// Load saved data before starting the server
try {
  await loadDatabase();

  app.listen(PORT, () => {
    console.log("Database loaded successfully.");
    console.log("Server running on port " + PORT);
  });
} catch (error) {
  console.error("Failed to load database:", error);
  process.exit(1);
}