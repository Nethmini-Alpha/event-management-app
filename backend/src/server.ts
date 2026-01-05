import app from "./app";
import { initializeDatabase } from "./db/connection";

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await initializeDatabase();
    console.log("Database initialized");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
