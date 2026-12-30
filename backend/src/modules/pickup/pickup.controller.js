const pickupService = require('./pickup.service');
const { success, error, paginated } = require('../../utils/response');

const createPickup = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      tenantId: req.tenantId,
      schoolId: req.schoolId,
      guardId: req.user._id,
    };
    if (req.file) data.capturedImage = req.file.path;
    const pickup = await pickupService.createPickup(data);
    return success(res, pickup, 'Pickup request created', 201);
  } catch (err) {
    next(err);
  }
};

const approve = async (req, res, next) => {
  try {
    const pickup = await pickupService.approve(
      req.params.id,
      req.tenantId,
      req.schoolId,
      req.user._id,
      req.body.remarks
    );
    return success(res, pickup, 'Pickup approved');
  } catch (err) {
    if (err.message.includes('not found') || err.message.includes('already')) {
      return error(res, err.message, 400);
    }
    next(err);
  }
};

const reject = async (req, res, next) => {
  try {
    const pickup = await pickupService.reject(
      req.params.id,
      req.tenantId,
      req.schoolId,
      req.user._id,
      req.body.rejectionReason || 'Rejected by guard'
    );
    return success(res, pickup, 'Pickup rejected');
  } catch (err) {
    if (err.message.includes('not found') || err.message.includes('already')) {
      return error(res, err.message, 400);
    }
    next(err);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const result = await pickupService.getHistory(req.query, req.tenantId, req.schoolId);
    return paginated(res, result.data, result.total, result.page, result.limit);
  } catch (err) {
    next(err);
  }
};

module.exports = { createPickup, approve, reject, getHistory };
