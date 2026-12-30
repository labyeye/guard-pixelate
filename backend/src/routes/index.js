const express = require('express');
const router = express.Router();

router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/schools', require('../modules/schools/school.routes'));
router.use('/users', require('../modules/users/user.routes'));
router.use('/parents', require('../modules/parents/parent.routes'));
router.use('/students', require('../modules/students/student.routes'));
router.use('/mappings', require('../modules/guardians/guardian.routes'));
router.use('/guardians', require('../modules/guardians/guardian.routes'));
router.use('/face', require('../modules/faceRecognition/face.routes'));
router.use('/pickups', require('../modules/pickup/pickup.routes'));
router.use('/dashboard', require('../modules/dashboard/dashboard.routes'));

module.exports = router;
