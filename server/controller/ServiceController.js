const Service = require('../models/Service');

exports.listServices = async (_req, res) => {
  try {
    const services = await Service.find({ active: true }).sort({ price: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load services', error: error.message });
  }
};
