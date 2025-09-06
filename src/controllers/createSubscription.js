const Subscription = require("../models/subscriptionModel"); // Import your Subscription model
const catchAsync = require("../utils/catchAsync");

const createSubscription = catchAsync(async (req, res, next) => {
  try {
    const { user, pricingName, pricings, autoRenew = true } = req.body;
    console.log(`User: `, user);
    console.log(`pricingName: `, pricingName);
    console.log(`pricings: `, pricings);
    console.log(`autoRenew: `, autoRenew);

    const subscription = await Subscription.create({
      user: user,
      pricingName: pricingName,
      pricings: pricings,
      status: "active",
      autoRenew: autoRenew,
    });

    console.log("Subscription created successfully:", subscription);
    res.status(201).json({ status: "success", data: subscription });
  } catch (err) {
    console.error("Error creating subscription:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = createSubscription;
