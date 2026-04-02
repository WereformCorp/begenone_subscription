const express = require("express");

const getPricing = require("../../controllers/pricing/getPricing");
const createSubscription = require("../../controllers/createSubscription");
const getCheckoutSession = require("../../controllers/pricing/getCheckoutSession");
const protect = require("../../middleware/protectMiddleware");
const {
  validatePricingIDParam,
  checkValidationErrors,
} = require("../../middleware/validator");

const router = express.Router();

router.route("/").get(getPricing).post(createSubscription);

// Same as monolith: authenticate only (no prior-active-subscription gate on checkout).
router.post(
  "/:pricingID/checkout",
  validatePricingIDParam(),
  checkValidationErrors,
  protect,
  getCheckoutSession,
);

module.exports = router;
