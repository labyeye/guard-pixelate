const mongoose = require('mongoose');
const { STATUS } = require('../../utils/constants');

const parentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    address: { type: String, trim: true },
    photo: { type: String },
    faceEmbedding: { type: [Number], select: false },
    faceRegistered: { type: Boolean, default: false },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

parentSchema.index({ tenantId: 1, schoolId: 1 });
parentSchema.index({ mobile: 1 });

module.exports = mongoose.model('Parent', parentSchema);
