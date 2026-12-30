const Parent = require('./parent.model');
const { getPagination, getSort } = require('../../utils/pagination');

const create = async (data, file, userId) => {
  const parentData = { ...data, createdBy: userId };
  if (file) parentData.photo = file.path;
  return Parent.create(parentData);
};

const findAll = async (query, tenantId, schoolId) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query);

  const filter = { tenantId, schoolId };
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { mobile: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }
  if (query.status) filter.status = query.status;

  const [data, total] = await Promise.all([
    Parent.find(filter).sort(sort).skip(skip).limit(limit),
    Parent.countDocuments(filter),
  ]);

  return { data, total, page, limit };
};

const findById = async (id, tenantId, schoolId) => {
  const parent = await Parent.findOne({ _id: id, tenantId, schoolId });
  if (!parent) throw new Error('Parent not found');
  return parent;
};

const update = async (id, data, file, tenantId, schoolId) => {
  const parent = await findById(id, tenantId, schoolId);
  if (file) data.photo = file.path;
  Object.assign(parent, data);
  return parent.save();
};

const remove = async (id, tenantId, schoolId) => {
  const parent = await findById(id, tenantId, schoolId);
  await parent.deleteOne();
};

module.exports = { create, findAll, findById, update, remove };
