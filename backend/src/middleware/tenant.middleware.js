const { error } = require('../utils/response');

const enforceTenant = (req, res, next) => {
  if (!req.tenantId || !req.schoolId) {
    return error(res, 'Tenant context missing', 400);
  }
  next();
};

module.exports = enforceTenant;
