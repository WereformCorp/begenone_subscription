const catchAsync = require("../../utils/catchAsync");
const getStripe = require("../../utils/stripeClient");
const Pricing = require("../../models/pricingModel");
const AppError = require("../../utils/appError");
const { logError } = require("../utils/winstonLogger");

const isProd = process.env.NODE_ENV === "production";

const successUrlRaw = isProd
  ? process.env.PROD_SUCCESS_URL || process.env.SUCCESS_URL
  : process.env.DEV_SUCCESS_URL || process.env.SUCCESS_URL;
const cancelUrlRaw = isProd
  ? process.env.PROD_CANCEL_URL || process.env.CANCEL_URL
  : process.env.DEV_CANCEL_URL || process.env.CANCEL_URL;

/** Stripe replaces {CHECKOUT_SESSION_ID} on redirect (shows on shell success page). */
function withCheckoutSessionId(url) {
  if (!url || url.includes("{CHECKOUT_SESSION_ID}")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}session_id={CHECKOUT_SESSION_ID}`;
}

const getCheckoutSession = catchAsync(async (req, res, next) => {
  try {
    const pricing = await Pricing.findById(req.params.pricingID);
    if (!pricing) {
      return next(new AppError("No pricing plan found for this id.", 404));
    }

    const userId = req.user.id;
    console.log(`USER ID FROM CHECKOUT SESSION 🟩🟩🟩:`, userId);
    const totalPrice = Math.round(Number(pricing.price) * 100);

    console.log(`Total price:`, totalPrice);

    if (!successUrlRaw || !cancelUrlRaw) {
      return next(
        new AppError(
          "Set DEV_SUCCESS_URL / DEV_CANCEL_URL (or SUCCESS_URL / CANCEL_URL) in config.env",
          500,
        ),
      );
    }

    const successUrl = withCheckoutSessionId(successUrlRaw);
    const cancelUrl = cancelUrlRaw;

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: req.user.eAddress.email,
      client_reference_id: req.params.pricingID,
      mode: "subscription",
      currency: "aud",
      line_items: [
        {
          price_data: {
            currency: "aud",
            product_data: {
              name: `${pricing.name} Subscription`,
              description: pricing.description,
              images: [
                `https://begenone-images.s3.us-east-1.amazonaws.com/begenone-white-transparent-logo-beta-min.png`,
              ],
            },
            unit_amount: totalPrice,
            recurring: {
              interval: "month",
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        pricingName: String(pricing.name),
        userId: String(userId),
      },
    });

    console.log(
      "SESSION FROM GET CHECKOUT SESSION FUNCTION 🟩⭕🟩⭕🟩:",
      session,
    );
    res.status(200).json({
      status: "success",
      session,
    });
  } catch (err) {
    console.log(
      `GET CHECKOUT SESSION | PRICING CONTROLLER | ERROR ⭕⭕⭕`,
      err,
    );
    if (err.type && err.type.startsWith("Stripe")) {
      logError("Stripe checkout session error", err.message || err);
      return next(
        new AppError(
          err.message || "Stripe error creating checkout session",
          400,
        ),
      );
    }
    throw err;
  }
});

module.exports = getCheckoutSession;
