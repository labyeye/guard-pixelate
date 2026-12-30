const studentService = require('./student.service');
const { success, error, paginated } = require('../../utils/response');

const create = async (req, res, next) => {
  try {
    const data = { ...req.body, tenantId: req.tenantId, schoolId: req.schoolId };
    const student = await studentService.create(data, req.file, req.user._id);
    return success(res, student, 'Student created', 201);
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const result = await studentService.findAll(req.query, req.tenantId, req.schoolId);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const student = await studentService.findById(req.params.id, req.tenantId, req.schoolId);
    return success(res, student);
  } catch (err) {
    if (err.message === 'Student not found') return error(res, err.message, 404);
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const student = await studentService.update(
      req.params.id, req.body, req.file, req.tenantId, req.schoolId
    );
    return success(res, student, 'Student updated');
  } catch (err) {
    if (err.message === 'Student not found') return error(res, err.message, 404);
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await studentService.remove(req.params.id, req.tenantId, req.schoolId);
    return success(res, null, 'Student deleted');
  } catch (err) {
    if (err.message === 'Student not found') return error(res, err.message, 404);
    next(err);
  }
};

module.exports = { create, getAll, getById, update, remove };
