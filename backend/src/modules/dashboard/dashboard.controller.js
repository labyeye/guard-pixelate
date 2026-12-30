const Parent = require('../parents/parent.model');
const Student = require('../students/student.model');
const PickupLog = require('../pickup/pickup.model');
const FaceLog = require('../faceRecognition/faceLog.model');
const { success } = require('../../utils/response');
const { PICKUP_STATUS } = require('../../utils/constants');

const getStats = async (req, res, next) => {
  try {
    const filter = { tenantId: req.tenantId, schoolId: req.schoolId };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayFilter = { ...filter, createdAt: { $gte: today } };

    const [
      totalParents,
      totalStudents,
      totalPickupsToday,
      approvedPickupsToday,
      pendingPickups,
      faceMatchRate,
      recentPickups,
    ] = await Promise.all([
      Parent.countDocuments(filter),
      Student.countDocuments(filter),
      PickupLog.countDocuments(todayFilter),
      PickupLog.countDocuments({ ...todayFilter, status: PICKUP_STATUS.APPROVED }),
      PickupLog.countDocuments({ ...filter, status: PICKUP_STATUS.PENDING }),
      FaceLog.countDocuments({ ...filter, result: 'match' }),
      PickupLog.find(filter)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('parentId', 'name photo')
        .populate('studentId', 'name className'),
    ]);

    const totalFaceLogs = await FaceLog.countDocuments(filter);
    const faceAccuracy = totalFaceLogs > 0 ? Math.round((faceMatchRate / totalFaceLogs) * 100) : 0;

    return success(res, {
      stats: {
        totalParents,
        totalStudents,
        totalPickupsToday,
        approvedPickupsToday,
        pendingPickups,
        faceAccuracy,
      },
      recentPickups,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
