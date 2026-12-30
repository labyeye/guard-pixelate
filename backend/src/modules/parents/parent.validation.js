const { body, validationResult } = require('express-validator');

const createParentValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('mobile').trim().notEmpty().withMessage('Mobile is required'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email required').normalizeEmail(),
];

const updateParentValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('mobile').optional().trim().notEmpty().withMessage('Mobile cannot be empty'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email required').normalizeEmail(),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  next();
};

module.exports = { createParentValidation, updateParentValidation, validate };
