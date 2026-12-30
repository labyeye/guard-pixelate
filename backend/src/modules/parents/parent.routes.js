const express = require('express');
const router = express.Router();
const controller = require('./parent.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');
const { createParentValidation, updateParentValidation, validate } = require('./parent.validation');
const { ROLES } = require('../../utils/constants');

router.use(authenticate);

router.post(
  '/',
  uploadSingle('photo'),
  createParentValidation,
  validate,
  controller.create
);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.put(
  '/:id',
  authorize(ROLES.SCHOOL_ADMIN, ROLES.SUPER_ADMIN),
  uploadSingle('photo'),
  updateParentValidation,
  validate,
  controller.update
);
router.delete('/:id', authorize(ROLES.SCHOOL_ADMIN, ROLES.SUPER_ADMIN), controller.remove);

module.exports = router;
