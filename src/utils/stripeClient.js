const Stripe = require("stripe");

let client;

/**
 * Returns a singleton Stripe SDK instance; reads STRIPE_SECRET_KEY from env at first use.
 */
function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set in config.env");
  }
  if (!client) {
    client = new Stripe(key);
  }
  return client;
}

module.exports = getStripe;
