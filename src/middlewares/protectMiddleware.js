/**
 * File: protectMiddleware.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Validate JWT via Auth microservice `authenticate` POST; set `req.user` from response.
 */

const axios = require("axios");
const catchAsync = require("../utils/catchAsync");

const protect = catchAsync(async (req, res, next) => {
  try {
    // 1) Get the token (similar to your middleware)
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies.jwt) {
      token = req.cookies.jwt;
    }

    // 2) Make the POST request to the authentication middleware in another microservice
    if (token) {
      const response = await axios.post(
        `${
          process.env.NODE_ENV === "production"
            ? process.env.PRODUCTION_APP_AUTH_API_URL_PRODUCTION
            : process.env.LOCALHOST_AUTH_URL
        }/api/v1/authentication/route-auth/authenticate`,
        {}, // You can send the token in the body if needed, or handle this in headers
        {
          headers: {
            Authorization: `Bearer ${token}`, // Attach the token here
          },
        },
      );

      // If successful, move to the next middleware
      req.user = response.data.user; // Assuming the response contains the user data
      return next();
    }

    throw new Error("No token provided.");
  } catch (err) {
    // Handle errors (You can customize error handling)
    console.error(err);
    return next(new Error("Authentication failed."));
  }
});

module.exports = protect;
