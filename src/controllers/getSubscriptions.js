/**
 * File: getSubscriptions.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - HTTP handler: list all subscription documents (`Subscription.find()`).
 */

const Subscription = require("../models/subscriptionModel");
const catchAsync = require("../utils/catchAsync");

const getSubscriptions = catchAsync(async (req, res) => {
  try {
    const subscriptions = await Subscription.find();

    return res.status(200).json({
      status: "success",
      data: subscriptions,
    });
  } catch (err) {
    console.error(`Error from Get Subscriptions Function: `, err.message);
    throw err;
  }
});

module.exports = { getSubscriptions };
