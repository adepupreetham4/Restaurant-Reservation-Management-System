const express = require('express');
const router = express.Router();
const {
  createReservation,
  getReservations,
  cancelReservation,
  updateReservation,
} = require('../controllers/reservationController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Customer/Admin routes
router.post('/', createReservation);
router.get('/', getReservations);
router.put('/:id/cancel', cancelReservation);

// Admin-only updates
router.put('/:id', authorize('admin'), updateReservation);

module.exports = router;
