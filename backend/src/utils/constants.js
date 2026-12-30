const ROLES = {
  SUPER_ADMIN: 'super_admin',
  SCHOOL_ADMIN: 'school_admin',
  SECURITY_GUARD: 'security_guard',
};

const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
};

const PICKUP_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

const VERIFICATION_METHOD = {
  FACE: 'face',
  MANUAL: 'manual',
  OTP: 'otp',
};

const RELATIONSHIP = {
  FATHER: 'father',
  MOTHER: 'mother',
  GUARDIAN: 'guardian',
  SIBLING: 'sibling',
  OTHER: 'other',
};

module.exports = { ROLES, STATUS, PICKUP_STATUS, VERIFICATION_METHOD, RELATIONSHIP };
