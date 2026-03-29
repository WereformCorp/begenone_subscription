/**
 * File: appError.js
 * Service: begenone_subscription
 *
 * Purpose:
 * - Operational HTTP error class: `statusCode`, derived `status`, `isOperational`.
 */

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.contructor);
  }
}

module.exports = AppError;
