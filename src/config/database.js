/**
 * MongoDB connection for the subscription microservice.
 *
 * Resolution order:
 * 1. MONGODB_URI or DATABASE_URI if set and not a placeholder (no "<...>" segments).
 * 2. Built from DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_CLUSTER, DATABASE,
 *    and optional DATABASE_OPTIONS (same pattern as the original monolith / lib_user_db setup).
 *
 * DATABASE_OPTIONS is only appended if non-empty, so you never get "?retryWrites=" with no value.
 */
const mongoose = require("mongoose");

function looksLikePlaceholderTemplate(uri) {
  if (!uri || typeof uri !== "string") return true;
  const t = uri.trim();
  if (!t) return true;
  return /<[^>]+>/.test(t);
}

function buildUriFromEnvParts() {
  const {
    DATABASE_USERNAME,
    DATABASE_PASSWORD,
    DATABASE_CLUSTER,
    DATABASE,
    DATABASE_OPTIONS,
  } = process.env;

  if (
    !DATABASE_USERNAME ||
    !DATABASE_PASSWORD ||
    !DATABASE_CLUSTER ||
    !DATABASE
  ) {
    return null;
  }

  const user = encodeURIComponent(DATABASE_USERNAME);
  const pass = encodeURIComponent(DATABASE_PASSWORD);
  let uri = `mongodb+srv://${user}:${pass}@${DATABASE_CLUSTER}/${DATABASE}`;

  const opts = (DATABASE_OPTIONS || "").trim();
  if (opts) {
    uri += `?${opts}`;
  }

  return uri;
}

const connectDB = async () => {
  const explicit =
    process.env.MONGODB_URI?.trim() || process.env.DATABASE_URI?.trim();

  let uri = explicit;
  if (looksLikePlaceholderTemplate(uri)) {
    uri = buildUriFromEnvParts();
  }

  if (!uri) {
    throw new Error(
      "Database URI missing: set a real MONGODB_URI/DATABASE_URI, or DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_CLUSTER, and DATABASE in config.env",
    );
  }

  await mongoose.connect(uri);
};

module.exports = { connectDB };
