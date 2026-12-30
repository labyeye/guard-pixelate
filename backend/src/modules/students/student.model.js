const mongoose = require('mongoose');
const { STATUS } = require('../../utils/constants');

const studentSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    name: { type: String, required: true, trim: true },
    admissionNumber: { type: String, required: true, trim: true },
    className: { type: String, trim: true },
    section: { type: String, trim: true },
    rollNumber: { type: String, trim: true },
    photo: { type: String },
    dateOfBirth: { type: Date },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.ACTIVE },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

studentSchema.index({ tenantId: 1, schoolId: 1 });
studentSchema.index({ admissionNumber: 1, schoolId: 1 }, { unique: true });

module.exports = mongoose.model('Student', studentSchema);
