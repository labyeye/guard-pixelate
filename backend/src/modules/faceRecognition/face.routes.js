const express = require('express');
const router = express.Router();
const controller = require('./face.controller');
const authenticate = require('../../middleware/auth.middleware');
const { uploadSingle } = require('../../middleware/upload.middleware');

router.use(authenticate);

router.post('/register-parent', uploadSingle('photo'), controller.registerParentFace);
router.post('/verify-parent', uploadSingle('image'), controller.verifyParentFace);

module.exports = router;
