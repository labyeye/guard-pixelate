const express = require('express');
const router = express.Router();
const controller = require('./user.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');
const { createUserValidation, updateUserValidation, validate } = require('./user.validation');
const { ROLES } = require('../../utils/constants');

router.use(authenticate);

router.post(
  '/',
  authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN),
  uploadSingle('profilePhoto'),
  createUserValidation,
  validate,
  controller.create
);
router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), controller.getAll);
router.get('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), controller.getById);
router.put(
  '/:id',
  authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN),
  uploadSingle('profilePhoto'),
  updateUserValidation,
  validate,
  controller.update
);
router.post('/:id/reset-password', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), controller.resetPassword);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), controller.remove);

module.exports = router;
