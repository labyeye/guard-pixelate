/**
 * NestGuard Demo Seed
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { Tenant, School } = require('./src/modules/schools/school.model');
const User = require('./src/modules/auth/auth.model');
const Parent = require('./src/modules/parents/parent.model');
const Student = require('./src/modules/students/student.model');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nestguard';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Wipe previous demo data
  await Promise.all([
    Tenant.deleteMany({ slug: 'demo-school' }),
    School.deleteMany({ email: 'admin@demoschool.com' }),
    User.deleteMany({ email: { $in: ['admin@demoschool.com', 'guard@demoschool.com'] } }),
    Parent.deleteMany({ mobile: '9876543210' }),
    Student.deleteMany({ admissionNumber: 'DEMO001' }),
  ]);

  // Tenant
  const tenant = await Tenant.create({ name: 'Demo School Trust', slug: 'demo-school' });

  // School
  const school = await School.create({
    tenantId: tenant._id,
    name: 'Demo Public School',
    address: '123 School Lane, City',
    phone: '9000000001',
    email: 'admin@demoschool.com',
  });

  // Admin — password hashed by pre-save hook
  const admin = await User.create({
    tenantId: tenant._id,
    schoolId: school._id,
    name: 'School Admin',
    email: 'admin@demoschool.com',
    mobile: '9000000001',
    password: 'Admin1234',
    role: 'school_admin',
  });

  // Security Guard
  await User.create({
    tenantId: tenant._id,
    schoolId: school._id,
    name: 'Security Guard',
    email: 'guard@demoschool.com',
    mobile: '9000000002',
    password: 'Guard1234',
    role: 'security_guard',
  });

  // Parent
  const parent = await Parent.create({
    tenantId: tenant._id,
    schoolId: school._id,
    name: 'Rahul Sharma',
    mobile: '9876543210',
    email: 'rahul@example.com',
    address: '456 Parent Street, City',
    faceRegistered: false,
    createdBy: admin._id,
  });

  // Student
  const student = await Student.create({
    tenantId: tenant._id,
    schoolId: school._id,
    name: 'Aryan Sharma',
    admissionNumber: 'DEMO001',
    className: 'Class 5',
    section: 'A',
    rollNumber: '12',
    createdBy: admin._id,
  });

  console.log('\n Demo seed complete!\n');
  console.log('LOGIN CREDENTIALS');
  console.log('  Admin → admin@demoschool.com / Admin1234');
  console.log('  Guard → guard@demoschool.com / Guard1234');
  console.log('\nIDs');
  console.log('  School ID  :', school._id.toString());
  console.log('  Parent ID  :', parent._id.toString());
  console.log('  Student ID :', student._id.toString());

  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
