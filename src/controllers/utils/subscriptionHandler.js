const User = require("../../models/userModel");
const Subscription = require("../../models/subscriptionModel");

/**
 * Plain async (not catchAsync): called directly from webhooks with a subscription document.
 */
async function applySubscription(subscription) {
  try {
    console.log(`SUBSCRIPTION FROM APPLY_SUBSCRIPTION FUNCTION:`, subscription);
    console.log(`USER ID`, subscription.user);
    const userId = subscription.user;

    const userData = await User.findById(userId).populate({
      path: "subscriptions",
    });

    if (!userData) throw new Error("User not found");

    const activeSubscription = await Subscription.findOne({
      user: userId,
      currentActiveSubscription: subscription._id,
      active: true,
    });

    console.log(`ACTIVE SUBSCRIPTION`, activeSubscription);

    if (activeSubscription && activeSubscription._id === subscription._id) {
      activeSubscription.active = false;
      activeSubscription.status = "inactive";
      activeSubscription.autoRenew = false;
      activeSubscription.endDate = new Date();
      await activeSubscription.save();
    }
    console.log(`USER DATA SUBSCRIPTIONS:`, userData.subscriptions);
    console.log(`ACTIVE SUBSCRIPTIONS:`, activeSubscription);

    if (!Array.isArray(userData.subscriptions)) {
      userData.subscriptions = [];
    }
    userData.subscriptions.push(subscription._id);
    userData.currentActiveSubscription = subscription._id;
    await userData.save();

    console.log(`USER DATA`, userData);
    console.log("Subscription applied successfully");
  } catch (err) {
    console.log(
      `❌❌❌ ERROR | SUBSCRIPTION HANDLER | SUBSCRIPTION CONTROLLER ❌❌❌`,
      err,
    );
    throw err;
  }
}

module.exports = applySubscription;
