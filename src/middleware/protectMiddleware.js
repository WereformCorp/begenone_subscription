const axios = require("axios");
const catchAsync = require("../utils/catchAsync");

const protect = catchAsync(async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies.jwt) {
      token = req.cookies.jwt;
    }

    if (token) {
      const response = await axios.post(
        `${
          process.env.NODE_ENV === "production"
            ? process.env.PRODUCTION_APP_AUTH_API_URL_PRODUCTION
            : process.env.LOCALHOST_AUTH_URL
        }/api/v1/authentication/route-auth/authenticate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      req.user = response.data.user;
      return next();
    }

    throw new Error("No token provided.");
  } catch (err) {
    console.error(err);
    return next(new Error("Authentication failed."));
  }
});

module.exports = protect;
