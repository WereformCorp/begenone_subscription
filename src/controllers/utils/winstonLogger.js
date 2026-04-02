const winston = require("winston");

const isDev = process.env.NODE_ENV !== "production";

const transports = isDev
  ? [new winston.transports.Console()]
  : [
      new winston.transports.Console(),
      new winston.transports.File({ filename: "app.log" }),
    ];

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports,
});

const logInfo = (message, data) => {
  logger.info(message, { data });
};

const logError = (message, data) => {
  if (data instanceof Error) {
    logger.error(message, { stack: data.stack, errMessage: data.message });
  } else {
    logger.error(message, { data });
  }
};

module.exports = { logInfo, logError, logger };
