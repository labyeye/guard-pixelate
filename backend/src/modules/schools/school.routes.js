const express = require('express');
const router = express.Router();
const controller = require('./school.controller');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');
const { ROLES } = require('../../utils/constants');

router.use(authenticate);

// Tenant routes — super_admin only
router.post('/tenants', authorize(ROLES.SUPER_ADMIN), controller.createTenant);
router.get('/tenants', authorize(ROLES.SUPER_ADMIN), controller.getAllTenants);
router.get('/tenants/:id', authorize(ROLES.SUPER_ADMIN), controller.getTenantById);
router.put('/tenants/:id', authorize(ROLES.SUPER_ADMIN), controller.updateTenant);

// School routes — super_admin and school_admin
router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), uploadSingle('logo'), controller.createSchool);
router.get('/', controller.getAllSchools);
router.get('/:id', controller.getSchoolById);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.SCHOOL_ADMIN), uploadSingle('logo'), controller.updateSchool);

module.exports = router;
