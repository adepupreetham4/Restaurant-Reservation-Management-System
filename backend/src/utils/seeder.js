require('dotenv').config({ path: __dirname + '/../../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Table = require('../models/Table');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    // Seed default Tables if empty
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      console.log('Seeding tables...');
      const tables = [
        { number: 1, capacity: 2 },
        { number: 2, capacity: 2 },
        { number: 3, capacity: 4 },
        { number: 4, capacity: 4 },
        { number: 5, capacity: 6 },
        { number: 6, capacity: 8 },
      ];
      await Table.insertMany(tables);
      console.log('6 default tables seeded.');
    } else {
      console.log('Tables already exist, skipping seeding.');
    }

    // Seed admin User if empty
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      console.log('Seeding admin user...');
      await User.create({
        name: 'Restaurant Admin',
        email: 'admin@restaurant.com',
        password: 'adminpassword123',
        role: 'admin',
      });
      console.log('Admin user seeded (admin@restaurant.com / adminpassword123).');
    } else {
      console.log('Admin user already exists, skipping seeding.');
    }

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
