const mongoose = require('mongoose');

const faceRecognitionLogSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    image: { type: String },
    matchedParentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
    confidence: { type: Number },
    result: { type: String, enum: ['match', 'no_match', 'error'], required: true },
    processingTimeMs: { type: Number },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

faceRecognitionLogSchema.index({ tenantId: 1, schoolId: 1, createdAt: -1 });

module.exports = mongoose.model('FaceRecognitionLog', faceRecognitionLogSchema);
