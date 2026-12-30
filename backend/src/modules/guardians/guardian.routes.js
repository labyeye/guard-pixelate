const express = require('express');
const router = express.Router();
const controller = require('./guardian.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const { ROLES } = require('../../utils/constants');

router.use(authenticate);

router.post('/', controller.create);
router.get('/', controller.getAll);
router.delete('/:id', authorize(ROLES.SCHOOL_ADMIN, ROLES.SUPER_ADMIN), controller.remove);

module.exports = router;
