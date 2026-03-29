/**
 * File: pricingRoutes.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Pricing API: list/create plans, protected Stripe checkout session by `pricingID`.
 *
 * Flow Overview:
 * - GET `/checkout-session/:pricingID` → `protect` → `getCheckoutSession`; GET|POST `/` → `getPricings` / `createSubscription`.
 */

const express = require("express");
// const { body, validationResult } = require('express-validator');

// const {
//   validatePricingID,
//   checkValidationErrors,
// } = require('../controllers/util-controllers/validator');

const getPricings = require("../../controllers/getPricing");
const getCheckoutSession = require("../../controllers/getCheckoutSession");
const protect = require("../../middlewares/protectMiddleware");
const createSubscription = require("../../controllers/createSubscription");

const router = express.Router({ mergeParams: true });

router.get(
  "/checkout-session/:pricingID",
  // validatePricingID(),
  // checkValidationErrors,
  protect,
  getCheckoutSession,
  // authController.protect,
  // pricingController.getCheckoutSession,
);

router.route("/").get(getPricings).post(createSubscription);

module.exports = router;
