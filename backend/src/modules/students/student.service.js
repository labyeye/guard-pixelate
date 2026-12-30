const Student = require('./student.model');
const { getPagination, getSort } = require('../../utils/pagination');

const create = async (data, file, userId) => {
  const studentData = { ...data, createdBy: userId };
  if (file) studentData.photo = file.path;
  return Student.create(studentData);
};

const findAll = async (query, tenantId, schoolId) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query, 'name');

  const filter = { tenantId, schoolId };
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { admissionNumber: { $regex: query.search, $options: 'i' } },
      { className: { $regex: query.search, $options: 'i' } },
    ];
  }
  if (query.className) filter.className = query.className;
  if (query.section) filter.section = query.section;
  if (query.status) filter.status = query.status;

  const [data, total] = await Promise.all([
    Student.find(filter).sort(sort).skip(skip).limit(limit),
    Student.countDocuments(filter),
  ]);

  return { data, total, page, limit };
};

const findById = async (id, tenantId, schoolId) => {
  const student = await Student.findOne({ _id: id, tenantId, schoolId });
  if (!student) throw new Error('Student not found');
  return student;
};

const update = async (id, data, file, tenantId, schoolId) => {
  const student = await findById(id, tenantId, schoolId);
  if (file) data.photo = file.path;
  Object.assign(student, data);
  return student.save();
};

const remove = async (id, tenantId, schoolId) => {
  const student = await findById(id, tenantId, schoolId);
  await student.deleteOne();
};

module.exports = { create, findAll, findById, update, remove };
