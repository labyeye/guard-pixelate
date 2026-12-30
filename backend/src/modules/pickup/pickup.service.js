const PickupLog = require('./pickup.model');
const { getPagination, getSort } = require('../../utils/pagination');
const { PICKUP_STATUS } = require('../../utils/constants');
const notificationService = require('../../services/notification.service');

const createPickup = async (data) => {
  const pickup = await PickupLog.create(data);
  await pickup.populate([
    { path: 'parentId', select: 'name mobile photo' },
    { path: 'studentId', select: 'name admissionNumber className' },
    { path: 'guardId', select: 'name' },
  ]);

  notificationService.notifyPickupRequest(data.schoolId.toString(), pickup);
  return pickup;
};

const approve = async (pickupId, tenantId, schoolId, guardId, remarks) => {
  const pickup = await PickupLog.findOne({ _id: pickupId, tenantId, schoolId });
  if (!pickup) throw new Error('Pickup log not found');
  if (pickup.status !== PICKUP_STATUS.PENDING) throw new Error('Pickup already processed');

  pickup.status = PICKUP_STATUS.APPROVED;
  pickup.approvedAt = new Date();
  pickup.pickupTime = new Date();
  if (remarks) pickup.remarks = remarks;
  await pickup.save();

  notificationService.notifyPickupApproved(guardId.toString(), pickup);
  return pickup;
};

const reject = async (pickupId, tenantId, schoolId, guardId, rejectionReason) => {
  const pickup = await PickupLog.findOne({ _id: pickupId, tenantId, schoolId });
  if (!pickup) throw new Error('Pickup log not found');
  if (pickup.status !== PICKUP_STATUS.PENDING) throw new Error('Pickup already processed');

  pickup.status = PICKUP_STATUS.REJECTED;
  pickup.rejectedAt = new Date();
  pickup.rejectionReason = rejectionReason;
  await pickup.save();

  notificationService.notifyPickupRejected(guardId.toString(), pickup);
  return pickup;
};

const getHistory = async (query, tenantId, schoolId) => {
  const { page, limit, skip } = getPagination(query);
  const sort = getSort(query);

  const filter = { tenantId, schoolId };
  if (query.status) filter.status = query.status;
  if (query.studentId) filter.studentId = query.studentId;
  if (query.guardId) filter.guardId = query.guardId;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }

  const [data, total] = await Promise.all([
    PickupLog.find(filter)
      .populate('parentId', 'name mobile photo')
      .populate('studentId', 'name admissionNumber className')
      .populate('guardId', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    PickupLog.countDocuments(filter),
  ]);

  return { data, total, page, limit };
};

module.exports = { createPickup, approve, reject, getHistory };
