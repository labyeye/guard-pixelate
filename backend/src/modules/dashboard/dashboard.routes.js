const express = require('express');
const router = express.Router();
const controller = require('./dashboard.controller');
const authenticate = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/stats', controller.getStats);

module.exports = router;
