/**
 * Top-level router for the subscription microservice, mounted at `/api/v1/pricings`.
 *
 * - `/` — list/create pricing, checkout by pricing id
 * - `/subscriptions` — list subscriptions, get one by id
 */
const express = require("express");
const pricingRouter = require("./pricing/pricingRoutes");
const subscriptionRouter = require("./pricing/subscriptionRoutes");

const router = express.Router({ mergeParams: true });

router.use("/", pricingRouter);
router.use("/subscriptions", subscriptionRouter);

module.exports = router;
