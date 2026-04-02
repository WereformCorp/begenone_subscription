const catchAsync = require("../../utils/catchAsync");
const getStripe = require("../../utils/stripeClient");
const Subscription = require("../../models/subscriptionModel");
const applySubscription = require("../utils/subscriptionHandler");
const { logInfo, logError } = require("../utils/winstonLogger");
const User = require("../../models/userModel");
const Pricing = require("../../models/pricingModel");
const updateSubscriptionStatus = require("../utils/updateSubscriptionStatus");

/** Plain async: invoked directly (not as Express middleware). */
async function deleteSubscriptionStatus(subscriptionData) {
  try {
    console.log("Updating subscription for:", subscriptionData);
    const subscriptionId = subscriptionData.id;
    console.log(
      `SUBSCRIPTION ID FROM DELETE_SUBSCRIPTION_STATUS`,
      subscriptionId,
    );

    const { status } = subscriptionData;
    console.log(`STATUS FROM DELETE_SUBSCRIPTION_STATUS`, status);

    const validUntil = subscriptionData.expires_at
      ? new Date(subscriptionData.expires_at * 1000)
      : null;
    console.log(`VALID_UNTIL FROM DELETE_SUBSCRIPTION_STATUS`, validUntil);

    const subscription = await Subscription.findOne({
      stripeId: subscriptionId,
    });
    console.log(`SUBSCRIPTION FROM DELETE_SUBSCRIPTION_STATUS`, subscription);

    if (!subscription) throw new Error("Subscription not found in database");

    if (
      status === "canceled" ||
      status === "active" ||
      subscription.active === true
    ) {
      subscription.status = "inactive";
      subscription.active = false;
      subscription.endDate = new Date();
      subscription.autoRenew = false;
      console.log("Subscription marked as inactive:", subscription);
    } else {
      console.log(`Unhandled subscription status: ${status}`);
    }

    await subscription.save();

    console.log("Subscription updated successfully:", subscription);
  } catch (error) {
    console.error("Error in deleteSubscriptionStatus:", error.message);
    throw new Error("Subscription status update failed");
  }
}

/** Plain async: invoked directly from webhook (not as Express middleware). */
async function createBookingCheckout(session) {
  let pricingId = session.client_reference_id;
  let userId = session.metadata?.userId;
  let pricingName = session.metadata?.pricingName;

  // userId: metadata from checkout API, else match payer email (no Stripe API call).
  if (!userId) {
    const emailRaw =
      session.customer_details?.email ||
      session.customer_email ||
      (typeof session.customer === "object" && session.customer?.email);
    const email = typeof emailRaw === "string" ? emailRaw.toLowerCase().trim() : "";
    if (email) {
      const user = await User.findOne({ "eAddress.email": email });
      userId = user?._id?.toString();
    }
  }

  // Hydrate from Stripe only if still missing fields. Fails if STRIPE_SECRET_KEY mode
  // does not match the session (e.g. sk_live_* + cs_test_* → use sk_test_* locally).
  if (!pricingId || !userId || !session.subscription) {
    try {
      const stripe = getStripe();
      const full = await stripe.checkout.sessions.retrieve(session.id, {
        expand: ["subscription", "customer"],
      });
      pricingId = pricingId || full.client_reference_id;
      userId = userId || full.metadata?.userId;
      pricingName = pricingName || full.metadata?.pricingName;
      session = {
        ...session,
        ...full,
        subscription: full.subscription ?? session.subscription,
      };
    } catch (err) {
      console.warn(
        "[webhook] checkout.sessions.retrieve skipped/failed:",
        err.message,
        "| If session id starts with cs_test_, use sk_test_ in STRIPE_SECRET_KEY (and test webhook secret from stripe listen).",
      );
    }
  }

  if (!pricingId || !userId) {
    console.warn(
      "[webhook] checkout.session.completed skipped: need client_reference_id (Mongo pricing _id) and a user. " +
        "Use POST /api/v1/pricings/:pricingID/checkout so the session includes client_reference_id and metadata.userId, " +
        "or ensure the payer email matches a user in eAddress.email. " +
        `session.id=${session.id}`,
    );
    return;
  }

  if (!pricingName) {
    const plan = await Pricing.findById(pricingId).select("name").lean();
    pricingName = plan?.name ?? null;
  }

  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (!subscriptionId) {
    throw new Error(
      "checkout.session.completed has no subscription id (mode=subscription expected)",
    );
  }

  // Session expires_at is checkout expiry, often absent on completed webhooks; use subscription period end.
  let endDate;
  const exp = session.expires_at;
  if (exp != null && !Number.isNaN(Number(exp))) {
    endDate = new Date(Number(exp) * 1000);
  } else {
    try {
      const stripe = getStripe();
      const sub = await stripe.subscriptions.retrieve(subscriptionId);
      const periodEnd = sub.current_period_end;
      if (periodEnd != null && !Number.isNaN(Number(periodEnd))) {
        endDate = new Date(Number(periodEnd) * 1000);
      } else {
        endDate = new Date();
      }
    } catch (err) {
      console.warn(
        "[webhook] subscriptions.retrieve failed, using endDate=now:",
        err.message,
      );
      endDate = new Date();
    }
  }
  if (Number.isNaN(endDate.getTime())) {
    endDate = new Date();
  }

  const existingActiveSubscription = await Subscription.findOne({
    user: userId,
    active: true,
  });

  if (existingActiveSubscription) {
    await updateSubscriptionStatus(
      existingActiveSubscription.stripeId,
      "inactive",
      false,
      endDate,
    );
  }

  const newSubscription = await Subscription.create({
    user: userId,
    pricingName,
    pricings: pricingId,
    stripeId: subscriptionId,
    status: "active",
    autoRenew: true,
    active: true,
    endDate,
  });

  await User.findByIdAndUpdate(
    userId,
    {
      $push: { subscriptions: newSubscription._id },
      $set: { currentActiveSubscription: newSubscription._id },
    },
    { new: true },
  );

  console.log(`SUBSCRIPTION FROM WEBHOOK CHECKOUT`, newSubscription);

  await applySubscription(newSubscription);
}

const webhookCheckout = catchAsync(async (req, res, next) => {
  const signature = req.headers["stripe-signature"];

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );

    const eventType = event.type;
    const eventData = event.data.object;

    console.log("Webhook Event Received:", eventType, eventData);

    if (eventType === "checkout.session.completed") {
      try {
        logInfo("Checkout session completed", event.data.object);
        await createBookingCheckout(eventData);
      } catch (error) {
        console.error("createBookingCheckout error:", error.message);
        console.error(error.stack);
        logError("Error in createBookingCheckout:", error.message);
        return res.status(500).send("Internal Server Error");
      }
    }

    if (eventType === "customer.subscription.updated") {
      const subscriptionData = event.data.object;

      if (
        subscriptionData.status === "canceled" ||
        subscriptionData.canceled_at
      ) {
        console.log(
          "Subscription canceled, performing cancellation-specific action...",
        );

        if (subscriptionData.cancel_at_period_end) {
          console.log(
            "Subscription will cancel at the end of the current period",
          );
        }

        await deleteSubscriptionStatus(subscriptionData);
      } else {
        console.log("Subscription is not canceled. No action required.");
      }
    }

    res.status(200).json({ received: true });
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send("Webhook signature verification failed.");
  }
});

module.exports = webhookCheckout;
