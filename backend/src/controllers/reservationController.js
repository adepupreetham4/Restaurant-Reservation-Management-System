const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// Helper to get today's date in YYYY-MM-DD format (incorporating server's timezone)
const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc    Create a new reservation
// @route   POST /api/reservations
// @access  Private (Customer or Admin)
exports.createReservation = async (req, res) => {
  try {
    const { date, timeSlot, guests } = req.body;

    // Validate inputs
    if (!date || !timeSlot || !guests) {
      return res.status(400).json({ success: false, message: 'Please provide date, time slot, and number of guests' });
    }

    if (guests <= 0) {
      return res.status(400).json({ success: false, message: 'Number of guests must be at least 1' });
    }

    // Check if date is in the past (YYYY-MM-DD comparison)
    const todayStr = getTodayString();
    if (date < todayStr) {
      return res.status(400).json({ success: false, message: 'Cannot book reservations in the past' });
    }

    // Find all active tables
    const activeTables = await Table.find({ isActive: true });
    if (activeTables.length === 0) {
      return res.status(404).json({ success: false, message: 'No active tables configured in the restaurant' });
    }

    // Find tables that are already booked for this specific date and time slot
    const activeReservations = await Reservation.find({
      date,
      timeSlot,
      status: 'confirmed',
    });

    const bookedTableIds = activeReservations.map(res => res.table.toString());

    // Filter out booked tables and tables that are too small for the guest count
    const availableTables = activeTables.filter(table => {
      const isBooked = bookedTableIds.includes(table._id.toString());
      const hasCap = table.capacity >= guests;
      return !isBooked && hasCap;
    });

    if (availableTables.length === 0) {
      return res.status(409).json({
        success: false,
        message: 'No tables available with sufficient capacity for the chosen date and time slot.',
      });
    }

    // Assign the best match (the available table with the smallest capacity >= guest count)
    // to keep larger tables open for larger parties
    availableTables.sort((a, b) => a.capacity - b.capacity);
    const assignedTable = availableTables[0];

    // Create reservation
    const reservation = await Reservation.create({
      user: req.user.id,
      table: assignedTable._id,
      date,
      timeSlot,
      guests,
    });

    // Populate user and table options before returning
    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('user', 'name email')
      .populate('table', 'number capacity');

    res.status(201).json({ success: true, data: populatedReservation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reservations (all for admin, own for customer)
// @route   GET /api/reservations
// @access  Private
exports.getReservations = async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};

    // Customer can only view their own reservations
    if (req.user.role !== 'admin') {
      query.user = req.user.id;
    }

    // Add optional date filter
    if (date) {
      query.date = date;
    }

    const reservations = await Reservation.find(query)
      .populate('user', 'name email')
      .populate('table', 'number capacity')
      .sort({ date: 1, timeSlot: 1 });

    res.json({ success: true, data: reservations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel a reservation
// @route   PUT /api/reservations/:id/cancel
// @access  Private
exports.cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    // Customer can only cancel their own reservations
    if (req.user.role !== 'admin' && reservation.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this reservation' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    const updated = await Reservation.findById(req.params.id)
      .populate('user', 'name email')
      .populate('table', 'number capacity');

    res.json({ success: true, message: 'Reservation cancelled successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a reservation (Admin only - reschedule slot/guests/table)
// @route   PUT /api/reservations/:id
// @access  Private/Admin
exports.updateReservation = async (req, res) => {
  try {
    const { date, timeSlot, guests, tableId, status } = req.body;
    let reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    // Backup current details for conflict checks if they are changing
    const newDate = date || reservation.date;
    const newTimeSlot = timeSlot || reservation.timeSlot;
    const newGuests = guests || reservation.guests;
    const newStatus = status || reservation.status;

    // Check if table is changing or if date/slot is changing
    let targetTableId = tableId || reservation.table.toString();

    // Check capacity of target table
    const targetTable = await Table.findById(targetTableId);
    if (!targetTable) {
      return res.status(404).json({ success: false, message: 'Target table not found' });
    }
    if (targetTable.capacity < newGuests) {
      return res.status(400).json({
        success: false,
        message: `Table capacity (${targetTable.capacity}) is smaller than requested guests (${newGuests})`,
      });
    }

    // Double booking verification
    if (newStatus === 'confirmed') {
      const conflict = await Reservation.findOne({
        _id: { $ne: req.params.id }, // Exclude current reservation
        table: targetTableId,
        date: newDate,
        timeSlot: newTimeSlot,
        status: 'confirmed',
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `Double booking conflict: Table ${targetTable.number} is already booked for ${newDate} during ${newTimeSlot}`,
        });
      }
    }

    // Update reservation
    reservation.date = newDate;
    reservation.timeSlot = newTimeSlot;
    reservation.guests = newGuests;
    reservation.table = targetTableId;
    reservation.status = newStatus;

    await reservation.save();

    const updated = await Reservation.findById(req.params.id)
      .populate('user', 'name email')
      .populate('table', 'number capacity');

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
