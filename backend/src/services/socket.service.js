const { getIO } = require('../config/socket');
const logger = require('../utils/logger');

const emitToSchool = (schoolId, event, data) => {
  try {
    const io = getIO();
    io.to(`school:${schoolId}`).emit(event, data);
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};

const emitToGuard = (guardId, event, data) => {
  try {
    const io = getIO();
    io.to(`guard:${guardId}`).emit(event, data);
  } catch (err) {
    logger.warn(`Socket emit failed: ${err.message}`);
  }
};

const EVENTS = {
  PICKUP_REQUEST: 'pickup:request',
  PICKUP_APPROVED: 'pickup:approved',
  PICKUP_REJECTED: 'pickup:rejected',
  FACE_VERIFIED: 'face:verified',
  FACE_FAILED: 'face:failed',
};

module.exports = { emitToSchool, emitToGuard, EVENTS };
