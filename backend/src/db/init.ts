// MongoDB initialization is handled in connection.ts
// No manual table creation is needed with Mongoose

export async function initializeDatabase() {
  // Mongoose handles schema initialization automatically
  console.log("Database initialized successfully");
}
