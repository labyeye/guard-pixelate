const userService = require('./user.service');
const { success, error, paginated } = require('../../utils/response');

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users in the school
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
const create = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      tenantId: req.tenantId,
      schoolId: req.schoolId,
    };
    const user = await userService.create(data, req.file);
    return success(res, user, 'User created', 201);
  } catch (err) {
    if (err.message === 'Password is required') return error(res, err.message, 400);
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const result = await userService.findAll(req.query, req.tenantId, req.schoolId);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const user = await userService.findById(req.params.id, req.tenantId, req.schoolId);
    return success(res, user);
  } catch (err) {
    if (err.message === 'User not found') return error(res, err.message, 404);
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = await userService.update(
      req.params.id, req.body, req.file, req.tenantId, req.schoolId
    );
    return success(res, user, 'User updated');
  } catch (err) {
    if (err.message === 'User not found') return error(res, err.message, 404);
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return error(res, 'New password must be at least 6 characters', 400);
    }
    await userService.resetPassword(req.params.id, newPassword, req.tenantId, req.schoolId);
    return success(res, null, 'Password reset successfully');
  } catch (err) {
    if (err.message === 'User not found') return error(res, err.message, 404);
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await userService.remove(req.params.id, req.tenantId, req.schoolId, req.user._id);
    return success(res, null, 'User deleted');
  } catch (err) {
    if (err.message === 'User not found') return error(res, err.message, 404);
    if (err.message === 'Cannot delete your own account') return error(res, err.message, 400);
    next(err);
  }
};

module.exports = { create, getAll, getById, update, resetPassword, remove };
