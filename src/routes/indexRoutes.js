/**
 * File: indexRoutes.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Aggregate pricing and subscription route modules under `/route-pricings` and `/route-subscriptions`.
 */

const express = require("express");

const pricingRouter = require("./pricing-routes/pricingRoutes");
const subscriptionRouter = require("./subscription-routes/subscriptionRoutes");

const router = express.Router({ mergeParams: true });

router.use("/route-pricings", pricingRouter);
router.use("/route-subscriptions", subscriptionRouter);

module.exports = router;
