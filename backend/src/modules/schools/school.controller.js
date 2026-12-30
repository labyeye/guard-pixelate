const schoolService = require('./school.service');
const { success, error, paginated } = require('../../utils/response');

// ─── Tenants ──────────────────────────────────────────────
const createTenant = async (req, res, next) => {
  try {
    const tenant = await schoolService.createTenant(req.body);
    return success(res, tenant, 'Tenant created', 201);
  } catch (err) {
    if (err.message === 'Tenant slug already exists') return error(res, err.message, 409);
    next(err);
  }
};

const getAllTenants = async (req, res, next) => {
  try {
    const result = await schoolService.getAllTenants(req.query);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) { next(err); }
};

const getTenantById = async (req, res, next) => {
  try {
    const tenant = await schoolService.getTenantById(req.params.id);
    return success(res, tenant);
  } catch (err) {
    if (err.message === 'Tenant not found') return error(res, err.message, 404);
    next(err);
  }
};

const updateTenant = async (req, res, next) => {
  try {
    const tenant = await schoolService.updateTenant(req.params.id, req.body);
    return success(res, tenant, 'Tenant updated');
  } catch (err) {
    if (err.message === 'Tenant not found') return error(res, err.message, 404);
    next(err);
  }
};

// ─── Schools ──────────────────────────────────────────────
const createSchool = async (req, res, next) => {
  try {
    // super_admin can create for any tenant; school_admin scoped to own tenant
    const data = { ...req.body };
    if (!data.tenantId && req.tenantId) data.tenantId = req.tenantId;
    const school = await schoolService.createSchool(data, req.file);
    return success(res, school, 'School created', 201);
  } catch (err) { next(err); }
};

const getAllSchools = async (req, res, next) => {
  try {
    // super_admin sees all; others scoped to their tenant
    const tenantId = req.user.role === 'super_admin' ? null : req.tenantId;
    const result = await schoolService.getAllSchools(req.query, tenantId);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) { next(err); }
};

const getSchoolById = async (req, res, next) => {
  try {
    const tenantId = req.user.role === 'super_admin' ? null : req.tenantId;
    const school = await schoolService.getSchoolById(req.params.id, tenantId);
    return success(res, school);
  } catch (err) {
    if (err.message === 'School not found') return error(res, err.message, 404);
    next(err);
  }
};

const updateSchool = async (req, res, next) => {
  try {
    const tenantId = req.user.role === 'super_admin' ? null : req.tenantId;
    const school = await schoolService.updateSchool(req.params.id, req.body, req.file, tenantId);
    return success(res, school, 'School updated');
  } catch (err) {
    if (err.message === 'School not found') return error(res, err.message, 404);
    next(err);
  }
};

module.exports = {
  createTenant, getAllTenants, getTenantById, updateTenant,
  createSchool, getAllSchools, getSchoolById, updateSchool,
};
