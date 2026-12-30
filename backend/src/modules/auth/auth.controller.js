const authService = require('./auth.service');
const { success, error } = require('../../utils/response');

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login(email, password);
    return success(res, data, 'Login successful');
  } catch (err) {
    if (err.message === 'Invalid credentials' || err.message === 'Account is inactive') {
      return error(res, err.message, 401);
    }
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return error(res, 'Refresh token required', 400);
    const data = await authService.refreshAccessToken(refreshToken);
    return success(res, data, 'Token refreshed');
  } catch (err) {
    return error(res, 'Invalid or expired refresh token', 401);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id);
    return success(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user._id, currentPassword, newPassword);
    return success(res, null, 'Password changed successfully');
  } catch (err) {
    if (err.message === 'Current password is incorrect') return error(res, err.message, 400);
    next(err);
  }
};

const getMe = async (req, res) => {
  return success(res, req.user, 'User profile');
};

module.exports = { login, refreshToken, logout, changePassword, getMe };
