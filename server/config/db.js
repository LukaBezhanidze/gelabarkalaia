const dns = require('dns');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Service = require('../models/Service');
const User = require('../models/User');

dns.setServers(['1.1.1.1', '8.8.8.8']);

const defaultServices = [
  {
    name: 'Standard Clean',
    description: 'Dusting, vacuuming, mopping, kitchen and bathroom wipe-down.',
    price: 89,
    durationMinutes: 120,
  },
  {
    name: 'Deep Clean',
    description: 'Everything in standard plus baseboards, inside appliances, and detailed scrubbing.',
    price: 149,
    durationMinutes: 180,
  },
  {
    name: 'Move-In / Move-Out',
    description: 'Full top-to-bottom clean for empty homes before or after a move.',
    price: 199,
    durationMinutes: 240,
  },
];

const seedServices = async () => {
  const count = await Service.countDocuments();
  if (count === 0) {
    await Service.insertMany(defaultServices);
    console.log('Default cleaning services seeded');
  }
};

const seedAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) return;

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({
    name: 'Admin',
    email: ADMIN_EMAIL.toLowerCase(),
    password: hashedPassword,
    role: 'admin',
  });
  console.log('Admin account seeded');
};

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add your MongoDB Atlas connection string to .env');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Atlas connected');
    await seedServices();
    await seedAdmin();
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

module.exports = connectDB;
