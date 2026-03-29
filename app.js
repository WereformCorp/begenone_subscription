/**
 * File: app.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Express app for the Subscription microservice: CORS allowlist, security middleware, JSON routes under `/api/v1/subscription`.
 *
 * Flow Overview:
 * 1. Helmet, morgan (dev), JSON/urlencoded, cookies, mongoSanitize, xss, compression.
 * 2. `req.user` → `res.locals.user` via `attachUserToLocals`.
 * 3. Mount `indexRouter`; health `/`; 404 via `AppError`.
 */

const path = require("path");
const express = require("express");
const morgan = require("morgan");
// const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const cors = require("cors");
// const hpp = require("hpp");
const cookieParser = require("cookie-parser");
const compression = require("compression");

const AppError = require("./src/utils/appError");
const indexRouter = require("./src/routes/indexRoutes");

// Start Express App
const app = express();

// USING CORS
const allowedOrigins = [
  // LOCALHOST MICROSERVICES
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
  "http://localhost:3004",
  "http://localhost:3005",
  "http://localhost:3006",
  "http://localhost:3007",
  "http://localhost:3008",
  "http://localhost:3009",
  "http://localhost:3010",
  "http://localhost:3011",
  "http://localhost:3012",
  "http://localhost:3013",
  "http://localhost:3014",

  // LOCALHOST MFE (React frontends)
  "http://localhost:5000",
  "http://localhost:5008",

  // PRODUCTION MICROSERVICES
  "https://begenone.com",
  "https://www.begenone.com",
  "https://api-auth.begenone.com",
  "https://api-user.begenone.com",
  "https://api-channel.begenone.com",
  "https://api-subscription.begenone.com",
  "https://api-video.begenone.com",
  "https://api-wire.begenone.com",
  "https://api-aws.begenone.com",

  // PRODUCTION MFE FRONTENDS
  "https://shell.begenone.com",
  "https://video.begenone.com",
  "https://channel.begenone.com",
  "https://home.begenone.com",
  "https://wires.begenone.com",
  "https://upload.begenone.com",
  "https://subscription.begenone.com",
  "https://shared.begenone.com",
  "https://setting.begenone.com",
  "https://clipz.begenone.com",
];

// USING CORS
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.error(`CORS BLOCKED for origin: ${origin}`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// Serving static files
app.use(express.static(path.join(__dirname, "public")));

// SET SECURITY HTTP HEADERS
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: false,
    originAgentCluster: false,
  }),
);

// Development Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

console.log("Environment:", process.env.NODE_ENV || "development");
console.log("Node Version:", process.version);

app.use(express.json()); //{ limit: '10kb' }
app.use(express.urlencoded({ extended: true })); // limit: '10kb'
app.use(cookieParser());

// Data Sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data Sanitization against XSS
app.use(xss());
app.use(compression());

// Test Middlewares
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

const attachUserToLocals = (req, res, next) => {
  if (req.user) res.locals.user = req.user;
  next();
};

// Apply the middleware to all routes
app.use(attachUserToLocals);

// 3) ROUTE
app.use("/api/v1/subscription", indexRouter);
app.get("/", (req, res) => res.status(200).send("OK"));

// eslint-disable-next-line arrow-body-style
app.get("*", (req, res, next) => {
  return next(
    new AppError(`Can't find ${req.originalUrl} on this server!`, 404),
  );
});

module.exports = app;
