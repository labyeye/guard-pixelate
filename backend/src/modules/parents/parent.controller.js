const parentService = require('./parent.service');
const { success, error, paginated } = require('../../utils/response');

const create = async (req, res, next) => {
  try {
    const data = { ...req.body, tenantId: req.tenantId, schoolId: req.schoolId };
    const parent = await parentService.create(data, req.file, req.user._id);
    return success(res, parent, 'Parent created', 201);
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const result = await parentService.findAll(req.query, req.tenantId, req.schoolId);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const parent = await parentService.findById(req.params.id, req.tenantId, req.schoolId);
    return success(res, parent);
  } catch (err) {
    if (err.message === 'Parent not found') return error(res, err.message, 404);
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const parent = await parentService.update(
      req.params.id,
      req.body,
      req.file,
      req.tenantId,
      req.schoolId
    );
    return success(res, parent, 'Parent updated');
  } catch (err) {
    if (err.message === 'Parent not found') return error(res, err.message, 404);
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await parentService.remove(req.params.id, req.tenantId, req.schoolId);
    return success(res, null, 'Parent deleted');
  } catch (err) {
    if (err.message === 'Parent not found') return error(res, err.message, 404);
    next(err);
  }
};

module.exports = { create, getAll, getById, update, remove };
