const { body, validationResult } = require('express-validator');

const createStudentValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('admissionNumber').trim().notEmpty().withMessage('Admission number is required'),
  body('className').optional().trim(),
  body('section').optional().trim(),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
  }
  next();
};

module.exports = { createStudentValidation, validate };
