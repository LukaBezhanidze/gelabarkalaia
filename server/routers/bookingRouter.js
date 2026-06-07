const express = require('express');
const {
  createBooking,
  listBookings,
  updateBookingStatus,
  assignCleaner,
  listCleaners,
} = require('../controller/BookingController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', listBookings);
router.post('/', requireRole('customer', 'admin'), createBooking);
router.patch('/:id/status', updateBookingStatus);
router.patch('/:id/assign', requireRole('admin'), assignCleaner);
router.get('/cleaners/list', requireRole('admin'), listCleaners);

module.exports = router;
