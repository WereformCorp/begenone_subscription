const path = require("path");
const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const compression = require("compression");

const AppError = require("./src/utils/appError");
const { logError } = require("./src/controllers/utils/winstonLogger");
const webhookCheckout = require("./src/controllers/pricing/webhookCheckout");
const indexRouter = require("./src/routes/indexRoutes");

const app = express();

const allowedOrigins = [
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
  "http://localhost:5000",
  "http://localhost:5008",
  "https://begenone.com",
  "https://www.begenone.com",
  "https://api-auth.begenone.com",
  "https://api-user.begenone.com",
  "https://api-channel.begenone.com",
  "https://api-subscription.begenone.com",
  "https://api-video.begenone.com",
  "https://api-wire.begenone.com",
  "https://api-aws.begenone.com",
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

app.use(
  cors({
    origin(origin, callback) {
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

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginOpenerPolicy: false,
    originAgentCluster: false,
  }),
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

console.log("Environment:", process.env.NODE_ENV || "development");
console.log("Node Version:", process.version);

// Stripe webhook: raw body + verify signature (same as monolith). Must run BEFORE express.json().
app.post(
  "/webhooks-checkout",
  express.raw({ type: "application/json" }),
  webhookCheckout,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());
app.use(compression());

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

const attachUserToLocals = (req, res, next) => {
  if (req.user) {
    res.locals.user = req.user;
  }
  next();
};

app.use(attachUserToLocals);

app.use("/api/v1/pricings", indexRouter);

app.get("/", (req, res) => res.status(200).send("OK"));

app.all("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use((err, req, res, next) => {
  if (err instanceof AppError && err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  if (
    err.message === "Authentication failed." ||
    err.message === "No token provided."
  ) {
    return res.status(401).json({
      status: "fail",
      message: err.message,
    });
  }

  logError(err.message || "Unhandled error", err);
  return res.status(err.statusCode || 500).json({
    status: "error",
    message:
      process.env.NODE_ENV === "production"
        ? "Something went wrong"
        : err.message,
  });
});

module.exports = app;
