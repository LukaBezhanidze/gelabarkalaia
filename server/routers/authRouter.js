const express = require('express');
const { register, login, me, createStaff, listUsers } = require('../controller/AuthController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, me);
router.get('/users', auth, requireRole('admin'), listUsers);
router.post('/staff', auth, requireRole('admin'), createStaff);

module.exports = router;
