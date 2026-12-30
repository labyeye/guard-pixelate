const express = require('express');
const router = express.Router();
const controller = require('./student.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');
const { createStudentValidation, validate } = require('./student.validation');
const { ROLES } = require('../../utils/constants');

router.use(authenticate);

router.post(
  '/',
  uploadSingle('photo'),
  createStudentValidation,
  validate,
  controller.create
);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.put(
  '/:id',
  authorize(ROLES.SCHOOL_ADMIN, ROLES.SUPER_ADMIN),
  uploadSingle('photo'),
  controller.update
);
router.delete('/:id', authorize(ROLES.SCHOOL_ADMIN, ROLES.SUPER_ADMIN), controller.remove);

module.exports = router;
