const { emitToSchool, emitToGuard, EVENTS } = require('./socket.service');
const logger = require('../utils/logger');

const notifyPickupRequest = (schoolId, pickupData) => {
  emitToSchool(schoolId, EVENTS.PICKUP_REQUEST, pickupData);
  logger.info(`Pickup request notified to school ${schoolId}`);
};

const notifyPickupApproved = (guardId, pickupData) => {
  emitToGuard(guardId, EVENTS.PICKUP_APPROVED, pickupData);
};

const notifyPickupRejected = (guardId, pickupData) => {
  emitToGuard(guardId, EVENTS.PICKUP_REJECTED, pickupData);
};

const notifyFaceVerified = (schoolId, data) => {
  emitToSchool(schoolId, EVENTS.FACE_VERIFIED, data);
};

const notifyFaceFailed = (guardId, data) => {
  emitToGuard(guardId, EVENTS.FACE_FAILED, data);
};

module.exports = {
  notifyPickupRequest,
  notifyPickupApproved,
  notifyPickupRejected,
  notifyFaceVerified,
  notifyFaceFailed,
};
