"use strict";

// const Subscription = require("../models/subscriptionModel");
// const catchAsync = require("../utils/catchAsync");

// const getOneSubscription = catchAsync(async (req, res) => {
//   console.log(`Requested Params: `, req.params);
//   try {
//     const subscription = await Subscription.findById(req.params.id);

//     if (!subscription)
//       throw new Error(`No Subscription Matching the ID passed in.`);

//     console.log(
//       `Subscription from GET ONE SUBSCRIPTION FUNCTION: `,
//       subscription,
//     );

//     return res.status(200).json({
//       status: "success",
//       data: subscription,
//     });
//   } catch (err) {
//     console.error(`Error from Get Subscriptions Function: `, err.message);
//     throw err;
//   }
// });

// module.exports = { getOneSubscription };

/**
 * Fetch a single subscription by ID.
 * Returns full document or throws an error if missing.
 */

const Subscription = require("../models/subscriptionModel");
const catchAsync = require("../utils/catchAsync");

const getOneSubscription = catchAsync(async (req, res) => {
  console.log("Requested Params:", req.params);

  try {
    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
      throw new Error("No Subscription Matching the ID passed in.");
    }

    console.log(
      "Subscription from GET ONE SUBSCRIPTION FUNCTION:",
      subscription,
    );

    return res.status(200).json({
      status: "success",
      data: subscription,
    });
  } catch (err) {
    console.error("Error from Get Subscriptions Function:", err.message);
    throw err;
  }
});

module.exports = { getOneSubscription };
