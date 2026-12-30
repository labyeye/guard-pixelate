const pythonService = require('../../services/python.service');
const notificationService = require('../../services/notification.service');
const Parent = require('../parents/parent.model');
const Mapping = require('../guardians/guardian.model');
const FaceLog = require('./faceLog.model');
const { success, error } = require('../../utils/response');

const registerParentFace = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'Photo is required', 400);
    const { parentId } = req.body;
    if (!parentId) return error(res, 'parentId is required', 400);

    const parent = await Parent.findOne({
      _id: parentId,
      tenantId: req.tenantId,
      schoolId: req.schoolId,
    });
    if (!parent) return error(res, 'Parent not found', 404);

    const result = await pythonService.registerFace(req.file.path, parentId.toString());

    parent.faceEmbedding = result.embedding;
    parent.faceRegistered = true;
    if (!parent.photo) parent.photo = req.file.path;
    await parent.save();

    return success(res, { parentId, registered: true }, 'Face registered successfully');
  } catch (err) {
    next(err);
  }
};

const verifyParentFace = async (req, res, next) => {
  const startTime = Date.now();
  let capturedImagePath = req.file ? req.file.path : null;

  try {
    if (!req.file) return error(res, 'Captured image is required', 400);

    const result = await pythonService.verifyFace(req.file.path, req.schoolId.toString());
    const processingTimeMs = Date.now() - startTime;

    const logData = {
      tenantId: req.tenantId,
      schoolId: req.schoolId,
      image: capturedImagePath,
      confidence: result.confidence,
      result: result.matched ? 'match' : 'no_match',
      processingTimeMs,
      initiatedBy: req.user._id,
    };

    if (result.matched && result.parent_id) {
      const parent = await Parent.findById(result.parent_id);
      logData.matchedParentId = parent?._id;

      const mappings = await Mapping.find({
        parentId: result.parent_id,
        schoolId: req.schoolId,
        isActive: true,
      }).populate('studentId', 'name photo admissionNumber class');

      const students = mappings
        .map(m => m.studentId)
        .filter(Boolean)
        .map(s => ({
          _id: s._id,
          name: s.name,
          photo: s.photo,
          admissionNumber: s.admissionNumber,
          class: s.class,
        }));

      await FaceLog.create(logData);

      notificationService.notifyFaceVerified(req.schoolId.toString(), {
        parentId: result.parent_id,
        confidence: result.confidence,
      });

      return success(res, {
        matched: true,
        confidence: result.confidence,
        parent: parent
          ? { _id: parent._id, name: parent.name, mobile: parent.mobile, photo: parent.photo }
          : null,
        students,
      }, 'Face matched');
    }

    await FaceLog.create(logData);

    notificationService.notifyFaceFailed(req.user._id.toString(), { reason: 'No match found' });

    return success(res, { matched: false, confidence: result.confidence || 0 }, 'No face match found');
  } catch (err) {
    await FaceLog.create({
      tenantId: req.tenantId,
      schoolId: req.schoolId,
      image: capturedImagePath,
      result: 'error',
      processingTimeMs: Date.now() - startTime,
      initiatedBy: req.user._id,
    }).catch(() => {});
    next(err);
  }
};

module.exports = { registerParentFace, verifyParentFace };
