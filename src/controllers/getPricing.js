"use strict";
// const catchAsync = require("../utils/catchAsync");
// const Pricing = require("../models/pricingModel");

// const getPricings = catchAsync(async (req, res, next) => {
//   try {
//     const pricings = await Pricing.find();

//     if (!pricings) throw new Error(`No Pricings were found.`);

//     console.log(`Pricings are here: `, pricings);

//     return res.status(200).json({
//       status: "success",
//       data: pricings,
//     });
//   } catch (err) {
//     console.log(`GET PRICING | PRICING CONTROLLER | ERROR ⭕⭕⭕`, err);
//     throw err;
//   }
// });

// module.exports = getPricings;

/**
 * Retrieve all pricing plans.
 * Used for subscription-feature lookup and plan selection.
 */

const catchAsync = require("../utils/catchAsync");
const Pricing = require("../models/pricingModel");

const getPricings = catchAsync(async (req, res, next) => {
  try {
    const pricings = await Pricing.find();

    if (!pricings) {
      throw new Error("No Pricings were found.");
    }

    console.log("Pricings are here:", pricings);

    return res.status(200).json({
      status: "success",
      data: pricings,
    });
  } catch (err) {
    console.log("GET PRICING | PRICING CONTROLLER | ERROR ⭕⭕⭕", err);
    throw err;
  }
});

module.exports = getPricings;
