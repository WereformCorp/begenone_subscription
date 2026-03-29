/**
 * File: checkSubscription.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Export `checkSubscription` (hard gate for features like video upload) and `checkUserSubscription` (soft UI flags on `res.locals`).
 *
 * Flow Overview:
 * - Load user + `currentActiveSubscription`, resolve `Subscription` + `Pricing`, validate `videoUpload` / status; or set `subscriptionValid` / `showAds`.
 */

"use strict";

/**
 * Subscription middleware utilities for upload-gating and UI gating.
 * Uses:
 * 1. checkSubscription → hard-gate feature access (rejects if subscription invalid)
 * 2. checkUserSubscription → soft-gate UI decisions (ads, toggles, etc.)
 */

const Subscription = require("../models/subscriptionModel");
const Pricing = require("../models/pricingModel");
const User = require("../models/userModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

/**
 * Hard subscription validation:
 * Ensures user has an active subscription and that their pricing
 * tier allows "videoUpload" feature. Throws HTTP error otherwise.
 *
 * Flow:
 * 1. fetch user + populate currentActiveSubscription
 * 2. fetch subscription document
 * 3. fetch pricing document for subscription
 * 4. validate `active`, `status`, and pricing.features.videoUpload
 * 5. allow next() if valid, reject if not
 */
const checkSubscription = catchAsync(async (req, res, next) => {
  const user = await User.findById(res.locals.user._id).populate(
    "currentActiveSubscription",
  );

  if (!user || !user.currentActiveSubscription) {
    return res.status(400).json({
      status: "Failed",
      message:
        "No active subscription found. Please purchase a subscription to upload videos.",
    });
  }

  const subscription = await Subscription.findById(
    user.currentActiveSubscription,
  );
  if (!subscription) {
    return res.status(400).json({
      status: "Failed",
      message: "Subscription associated with user is invalid or not found.",
    });
  }

  const pricing = await Pricing.findById(subscription.pricings);
  if (!pricing) {
    return res.status(400).json({
      status: "Failed",
      message: "Pricing details for the subscription are missing.",
    });
  }

  const featureEnabled =
    pricing.features.get("videoUpload") ||
    subscription.active ||
    subscription.status === "active";

  if (!featureEnabled) {
    return res.status(400).json({
      status: "Failed",
      message: "You cannot upload videos. Please check your subscription.",
    });
  }

  return next();
});

/**
 * Soft subscription flagging:
 * Used on frontend UI decisions.
 * Does not block requests.
 * Sets:
 * - res.locals.subscriptionValid (boolean)
 * - res.locals.showAds (boolean)
 */
const checkUserSubscription = catchAsync(async (req, res, next) => {
  if (!res.locals.user) {
    res.locals.subscriptionValid = false;
    res.locals.showAds = true;
    return next();
  }

  const user = await User.findById(res.locals.user._id).populate(
    "currentActiveSubscription",
  );
  const subscription = await Subscription.findById(
    user.currentActiveSubscription,
  );
  let pricing = null;
  if (subscription && subscription.pricings) {
    pricing = await Pricing.findById(subscription.pricings);
  }

  if (!user || !user.currentActiveSubscription) {
    res.locals.subscriptionValid = false;
    res.locals.showAds = true;
    return next();
  }

  const invalid =
    !subscription ||
    subscription.pricingName === "signup" ||
    subscription.active === false ||
    subscription.status !== "active";

  if (invalid || !pricing) {
    res.locals.subscriptionValid = false;
    res.locals.showAds = true;
    return next();
  }

  res.locals.subscriptionValid = true;
  res.locals.showAds = false;
  return next();
});

module.exports = { checkSubscription, checkUserSubscription };
