const Mapping = require('./guardian.model');
const { success, error, paginated } = require('../../utils/response');
const { getPagination } = require('../../utils/pagination');

const create = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      tenantId: req.tenantId,
      schoolId: req.schoolId,
      createdBy: req.user._id,
    };
    const mapping = await Mapping.create(data);
    await mapping.populate(['parentId', 'studentId']);
    return success(res, mapping, 'Mapping created', 201);
  } catch (err) {
    if (err.code === 11000) return error(res, 'This parent-student mapping already exists', 409);
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { tenantId: req.tenantId, schoolId: req.schoolId };
    if (req.query.parentId) filter.parentId = req.query.parentId;
    if (req.query.studentId) filter.studentId = req.query.studentId;

    const [data, total] = await Promise.all([
      Mapping.find(filter)
        .populate('parentId', 'name mobile photo')
        .populate('studentId', 'name admissionNumber className')
        .skip(skip)
        .limit(limit),
      Mapping.countDocuments(filter),
    ]);

    return paginated(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const mapping = await Mapping.findOneAndDelete({
      _id: req.params.id,
      tenantId: req.tenantId,
      schoolId: req.schoolId,
    });
    if (!mapping) return error(res, 'Mapping not found', 404);
    return success(res, null, 'Mapping removed');
  } catch (err) {
    next(err);
  }
};

module.exports = { create, getAll, remove };
