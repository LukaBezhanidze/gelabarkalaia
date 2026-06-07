const express = require('express');
const { listServices } = require('../controller/ServiceController');

const router = express.Router();

router.get('/', listServices);

module.exports = router;
