const Subscription = require("../models/subscriptionModel");
const Pricing = require("../models/pricingModel");
const User = require("../models/userModel");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

const checkSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(res.locals.user._id).populate({
      path: "currentActiveSubscription",
      populate: { path: "pricings", model: "Pricing" },
    });
    if (!user || !user.currentActiveSubscription) {
      return res.status(400).json({
        status: "Failed",
        message: `No active subscription found. Please purchase a subscription to upload videos.`,
      });
    }

    const subscription = await Subscription.findById(
      user.currentActiveSubscription,
    );
    if (!subscription) {
      return res.status(400).json({
        status: "Failed",
        message: `Subscription associated with user is invalid or not found.`,
      });
    }

    const pricing = await Pricing.findById(subscription.pricings);
    if (!pricing) {
      return res.status(400).json({
        status: "Failed",
        message: `Pricing details for the subscription are missing.`,
      });
    }

    if (
      subscription.active ||
      subscription.status === "active" ||
      pricing.features.get("videoUpload")
    ) {
      return next();
    }
    return res.status(400).json({
      status: "Failed",
      message: `You cannot upload videos. Please check your subscription.`,
    });
  } catch (err) {
    console.error(`Subscription check failed:`, err);
    return next(new AppError(`Subscription validation failed.`, 500));
  }
};

const checkUserSubscription = catchAsync(async (req, res, next) => {
  try {
    if (!res.locals.user) {
      res.locals.subscriptionValid = false;
      res.locals.showAds = true;
      return next();
    }
    const user = await User.findById(res.locals.user._id).populate({
      path: "currentActiveSubscription",
      populate: { path: "pricings", model: "Pricing" },
    });

    console.log(`USER:`, user);
    if (!user || !user.currentActiveSubscription) {
      res.locals.subscriptionValid = false;
      res.locals.showAds = true;
      return next();
    }

    const subscription = await Subscription.findById(
      user.currentActiveSubscription,
    );
    const pricing = await Pricing.findById(subscription?.pricings);

    console.log(`SUBSCRIPTION ITSELF:`, subscription);

    if (
      !subscription ||
      subscription.pricingName === "signup" ||
      subscription.active === false ||
      subscription.status !== "active"
    ) {
      res.locals.subscriptionValid = false;
      res.locals.showAds = true;
      return next();
    }

    if (!pricing) {
      res.locals.subscriptionValid = false;
      res.locals.showAds = true;
      return next();
    }
    console.log(`PRICING ITSELF:`, pricing);

    res.locals.subscriptionValid = true;
    res.locals.showAds = false;
    return next();
  } catch (err) {
    console.error("Subscription check failed:", err);
    return next();
  }
});

module.exports = { checkSubscription, checkUserSubscription };
