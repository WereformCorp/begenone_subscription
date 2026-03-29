/**
 * File: authMiddleware.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Re-export shared `auth-middleware-begenone` for route protection.
 */

const authMiddleware = require("auth-middleware-begenone");

module.exports = authMiddleware;
