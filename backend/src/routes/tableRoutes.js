const express = require('express');
const router = express.Router();
const { getTables, createTable, updateTable, deleteTable } = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get tables is public to authenticated users
router.get('/', getTables);

// Admin-only management
router.post('/', authorize('admin'), createTable);
router.put('/:id', authorize('admin'), updateTable);
router.delete('/:id', authorize('admin'), deleteTable);

module.exports = router;
