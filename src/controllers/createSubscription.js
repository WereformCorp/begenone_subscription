"use strict";

// const Subscription = require("../models/subscriptionModel"); // Import your Subscription model
// const catchAsync = require("../utils/catchAsync");

// const createSubscription = catchAsync(async (req, res, next) => {
//   try {
//     const { user, pricingName, pricings, autoRenew = true } = req.body;
//     console.log(`User: `, user);
//     console.log(`pricingName: `, pricingName);
//     console.log(`pricings: `, pricings);
//     console.log(`autoRenew: `, autoRenew);

//     const subscription = await Subscription.create({
//       user: user,
//       pricingName: pricingName,
//       pricings: pricings,
//       status: "active",
//       autoRenew: autoRenew,
//     });

//     console.log("Subscription created successfully:", subscription);
//     res.status(201).json({ status: "success", data: subscription });
//   } catch (err) {
//     console.error("Error creating subscription:", err);
//     res.status(500).json({ status: "error", message: err.message });
//   }
// });

// module.exports = createSubscription;

/**
 * Subscription creation controller:
 * Creates a subscription record for a user with pricing linkage.
 * Notes:
 * - Accepts user, pricingName, pricings, and optional autoRenew flag
 * - Status defaults to "active"
 */

const Subscription = require("../models/subscriptionModel");
const catchAsync = require("../utils/catchAsync");

const createSubscription = catchAsync(async (req, res, next) => {
  const { user, pricingName, pricings, autoRenew = true } = req.body;

  console.log("User:", user);
  console.log("pricingName:", pricingName);
  console.log("pricings:", pricings);
  console.log("autoRenew:", autoRenew);

  try {
    const subscription = await Subscription.create({
      user,
      pricingName,
      pricings,
      status: "active",
      autoRenew,
    });

    console.log("Subscription created successfully:", subscription);

    return res.status(201).json({
      status: "success",
      data: subscription,
    });
  } catch (err) {
    console.error("Error creating subscription:", err);

    return res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

module.exports = createSubscription;
