const mongoose = require('mongoose');
const { PICKUP_STATUS, VERIFICATION_METHOD } = require('../../utils/constants');

const pickupLogSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    guardId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    confidenceScore: { type: Number, min: 0, max: 100 },
    verificationMethod: {
      type: String,
      enum: Object.values(VERIFICATION_METHOD),
      default: VERIFICATION_METHOD.FACE,
    },
    status: {
      type: String,
      enum: Object.values(PICKUP_STATUS),
      default: PICKUP_STATUS.PENDING,
    },
    capturedImage: { type: String },
    pickupTime: { type: Date },
    approvedAt: { type: Date },
    rejectedAt: { type: Date },
    remarks: { type: String, trim: true },
    rejectionReason: { type: String, trim: true },
  },
  { timestamps: true }
);

pickupLogSchema.index({ tenantId: 1, schoolId: 1 });
pickupLogSchema.index({ studentId: 1, createdAt: -1 });
pickupLogSchema.index({ guardId: 1, createdAt: -1 });

module.exports = mongoose.model('PickupLog', pickupLogSchema);
