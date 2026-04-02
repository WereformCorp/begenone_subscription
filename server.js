/**
 * Process entry: config.env, Mongo connection, HTTP listen, fatal process handlers.
 */
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "./config.env") });

console.log("PATH:", path.join(__dirname, "./config.env"));

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("❌ UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err);
  process.exit(1);
});

const {
  DATABASE_USERNAME,
  DATABASE_PASSWORD,
  DATABASE_CLUSTER,
  DATABASE,
  DATABASE_OPTIONS,
} = process.env;

const { connectDB } = require("./src/config/database");

// Validate and connect (URI may be built inside connectDB from these vars)
(async () => {
  try {
    if (
      !process.env.MONGODB_URI?.trim() &&
      !process.env.DATABASE_URI?.trim() &&
      (!DATABASE_USERNAME ||
        !DATABASE_PASSWORD ||
        !DATABASE_CLUSTER ||
        !DATABASE)
    ) {
      throw new Error(
        "Missing database config: set MONGODB_URI/DATABASE_URI or DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_CLUSTER, DATABASE",
      );
    }
    await connectDB();
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    process.exit(1);
  }

  const PORT = process.env.PORT || 5000;
  const app = require("./app");

  app.listen(PORT, () => console.log(`🚀 DB Service running on port ${PORT}`));

  process.on("unhandledRejection", (err) => {
    console.error("❌ UNHANDLED REJECTION! Shutting down...");
    console.error(err);
    process.exit(1);
  });
})();
