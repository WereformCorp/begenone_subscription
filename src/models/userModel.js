/**
 * User model subset for subscription flows (same collection as monolith).
 * strict: false preserves existing documents with fields not declared here.
 */
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String },
    eAddress: {
      email: { type: String },
    },
    subscriptions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subscription",
      },
    ],
    currentActiveSubscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
    },
  },
  { strict: false, collection: "users" },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
