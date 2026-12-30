const mongoose = require('mongoose');
const { RELATIONSHIP } = require('../../utils/constants');

const mappingSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    relationship: {
      type: String,
      enum: Object.values(RELATIONSHIP),
      default: RELATIONSHIP.GUARDIAN,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

mappingSchema.index({ tenantId: 1, schoolId: 1 });
mappingSchema.index({ parentId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model('ParentStudentMapping', mappingSchema);
