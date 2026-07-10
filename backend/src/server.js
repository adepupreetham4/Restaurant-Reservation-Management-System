require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import Models for auto-seeding
const Table = require('./models/Table');
const User = require('./models/User');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Auto-seed function (Ensures DB is ready on startup)
const autoSeed = async () => {
  try {
    // Seed default Tables if empty
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      console.log('Auto-Seeding tables...');
      const tables = [
        { number: 1, capacity: 2 },
        { number: 2, capacity: 2 },
        { number: 3, capacity: 4 },
        { number: 4, capacity: 4 },
        { number: 5, capacity: 6 },
        { number: 6, capacity: 8 },
      ];
      await Table.insertMany(tables);
      console.log('6 default tables auto-seeded.');
    }

    // Seed admin User if empty
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      console.log('Auto-Seeding admin user...');
      await User.create({
        name: 'Restaurant Admin',
        email: 'admin@restaurant.com',
        password: 'adminpassword123',
        role: 'admin',
      });
      console.log('Admin user auto-seeded (admin@restaurant.com / adminpassword123).');
    }
  } catch (err) {
    console.error(`Auto-seeding error: ${err.message}`);
  }
};

autoSeed();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tables', require('./routes/tableRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));

// Basic status route
app.get('/', (req, res) => {
  res.json({ status: 'active', message: 'Restaurant Reservation API is running.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
