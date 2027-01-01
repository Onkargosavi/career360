const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors
      .array()
      .map((e) => e.msg)
      .join('. ');
    return next(new AppError(formatted, 400, 'VALIDATION_ERROR'));
  }
  next();
};

module.exports = validate;
