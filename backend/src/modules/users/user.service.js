const User = require('../auth/auth.model');
const { getPagination, getSort } = require('../../utils/pagination');

const create = async (data, file) => {
  if (file) data.profilePhoto = file.path;
  // password required for create — will be hashed by pre-save hook
  if (!data.password) throw new Error('Password is required');
  return User.create(data);
};

const findAll = async (query, tenantId, schoolId) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query, 'name');

  const filter = { tenantId, schoolId };
  if (query.role) filter.role = query.role;
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { mobile: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [data, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { data, total, page, limit };
};

const findById = async (id, tenantId, schoolId) => {
  const user = await User.findOne({ _id: id, tenantId, schoolId });
  if (!user) throw new Error('User not found');
  return user;
};

const update = async (id, data, file, tenantId, schoolId) => {
  // Never update password via this route — use change-password
  delete data.password;
  delete data.refreshToken;
  if (file) data.profilePhoto = file.path;
  const user = await User.findOneAndUpdate(
    { _id: id, tenantId, schoolId },
    data,
    { new: true, runValidators: true }
  );
  if (!user) throw new Error('User not found');
  return user;
};

const resetPassword = async (id, newPassword, tenantId, schoolId) => {
  const user = await User.findOne({ _id: id, tenantId, schoolId }).select('+password');
  if (!user) throw new Error('User not found');
  user.password = newPassword;
  await user.save();
};

const remove = async (id, tenantId, schoolId, requesterId) => {
  if (id === requesterId.toString()) throw new Error('Cannot delete your own account');
  const user = await User.findOneAndDelete({ _id: id, tenantId, schoolId });
  if (!user) throw new Error('User not found');
};

module.exports = { create, findAll, findById, update, resetPassword, remove };
