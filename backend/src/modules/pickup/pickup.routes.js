const express = require('express');
const router = express.Router();
const controller = require('./pickup.controller');
const authenticate = require('../../middleware/auth.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');

router.use(authenticate);

router.post('/', uploadSingle('capturedImage'), controller.createPickup);
router.post('/:id/approve', controller.approve);
router.post('/:id/reject', controller.reject);
router.get('/history', controller.getHistory);

module.exports = router;
