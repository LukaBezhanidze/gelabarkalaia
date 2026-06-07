const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');

const populateBooking = (query) =>
  query
    .populate('customer', 'name email')
    .populate('cleaner', 'name email')
    .populate('service', 'name price durationMinutes');

exports.createBooking = async (req, res) => {
  try {
    const { serviceId, scheduledDate, scheduledTime, address, notes } = req.body;

    if (!serviceId || !scheduledDate || !scheduledTime || !address) {
      return res.status(400).json({ message: 'Service, date, time, and address are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service || !service.active) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      service: service._id,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      address,
      notes: notes || '',
      price: service.price,
    });

    const populated = await populateBooking(Booking.findById(booking._id));
    res.status(201).json(await populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create booking', error: error.message });
  }
};

exports.listBookings = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'customer') {
      filter = { customer: req.user._id };
    } else if (req.user.role === 'cleaner') {
      filter = { cleaner: req.user._id };
    }

    const bookings = await populateBooking(
      Booking.find(filter).sort({ scheduledDate: -1, createdAt: -1 })
    );
    res.json(await bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load bookings', error: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['confirmed', 'in_progress', 'completed', 'cancelled'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (req.user.role === 'cleaner') {
      if (booking.cleaner?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'This booking is not assigned to you' });
      }
      if (!['in_progress', 'completed'].includes(status)) {
        return res.status(403).json({ message: 'Cleaners can only mark jobs in progress or completed' });
      }
    }

    if (req.user.role === 'customer' && status !== 'cancelled') {
      return res.status(403).json({ message: 'Customers can only cancel bookings' });
    }

    if (req.user.role === 'customer' && booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This is not your booking' });
    }

    booking.status = status;
    await booking.save();

    const populated = await populateBooking(Booking.findById(booking._id));
    res.json(await populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update booking', error: error.message });
  }
};

exports.assignCleaner = async (req, res) => {
  try {
    const { cleanerId } = req.body;

    if (!cleanerId) {
      return res.status(400).json({ message: 'Cleaner ID is required' });
    }

    const cleaner = await User.findOne({ _id: cleanerId, role: 'cleaner' });
    if (!cleaner) {
      return res.status(404).json({ message: 'Cleaner not found' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.cleaner = cleaner._id;
    booking.status = 'confirmed';
    await booking.save();

    const populated = await populateBooking(Booking.findById(booking._id));
    res.json(await populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to assign cleaner', error: error.message });
  }
};

exports.listCleaners = async (_req, res) => {
  try {
    const cleaners = await User.find({ role: 'cleaner' }).select('name email');
    res.json(cleaners.map((c) => ({ id: c._id, name: c.name, email: c.email })));
  } catch (error) {
    res.status(500).json({ message: 'Failed to load cleaners', error: error.message });
  }
};
