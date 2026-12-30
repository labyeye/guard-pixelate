const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');
const authenticate = require('../../middleware/auth.middleware');
const { loginValidation, changePasswordValidation, validate } = require('./auth.validation');

router.post('/login', loginValidation, validate, controller.login);
router.post('/refresh', controller.refreshToken);
router.post('/logout', authenticate, controller.logout);
router.post('/change-password', authenticate, changePasswordValidation, validate, controller.changePassword);
router.get('/me', authenticate, controller.getMe);

module.exports = router;
