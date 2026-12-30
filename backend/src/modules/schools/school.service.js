const { Tenant, School } = require('./school.model');
const { getPagination, getSort } = require('../../utils/pagination');

// ─── Tenant ───────────────────────────────────────────────
const createTenant = async (data) => {
  const existing = await Tenant.findOne({ slug: data.slug });
  if (existing) throw new Error('Tenant slug already exists');
  return Tenant.create(data);
};

const getAllTenants = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query, 'name');
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.search) filter.name = { $regex: query.search, $options: 'i' };
  const [data, total] = await Promise.all([
    Tenant.find(filter).sort(sort).skip(skip).limit(limit),
    Tenant.countDocuments(filter),
  ]);
  return { data, total, page, limit };
};

const getTenantById = async (id) => {
  const tenant = await Tenant.findById(id);
  if (!tenant) throw new Error('Tenant not found');
  return tenant;
};

const updateTenant = async (id, data) => {
  const tenant = await Tenant.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!tenant) throw new Error('Tenant not found');
  return tenant;
};

// ─── School ───────────────────────────────────────────────
const createSchool = async (data, file) => {
  if (file) data.logo = file.path;
  return School.create(data);
};

const getAllSchools = async (query, tenantId) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query, 'name');
  const filter = tenantId ? { tenantId } : {};
  if (query.status) filter.status = query.status;
  if (query.search) filter.name = { $regex: query.search, $options: 'i' };
  const [data, total] = await Promise.all([
    School.find(filter).populate('tenantId', 'name slug').sort(sort).skip(skip).limit(limit),
    School.countDocuments(filter),
  ]);
  return { data, total, page, limit };
};

const getSchoolById = async (id, tenantId) => {
  const filter = { _id: id };
  if (tenantId) filter.tenantId = tenantId;
  const school = await School.findOne(filter).populate('tenantId', 'name slug');
  if (!school) throw new Error('School not found');
  return school;
};

const updateSchool = async (id, data, file, tenantId) => {
  if (file) data.logo = file.path;
  const filter = { _id: id };
  if (tenantId) filter.tenantId = tenantId;
  const school = await School.findOneAndUpdate(filter, data, { new: true, runValidators: true });
  if (!school) throw new Error('School not found');
  return school;
};

module.exports = {
  createTenant, getAllTenants, getTenantById, updateTenant,
  createSchool, getAllSchools, getSchoolById, updateSchool,
};
