const { body, param, validationResult } = require("express-validator");

const validatePricingID = () => {
  return [body("pricingID").isMongoId().withMessage("Invalid pricing ID")];
};

const validatePricingIDParam = () => {
  return [param("pricingID").isMongoId().withMessage("Invalid pricing ID")];
};

const checkValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  validatePricingID,
  validatePricingIDParam,
  checkValidationErrors,
};
