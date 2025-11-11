const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');

// Register
router.post('/register', registerUser);

// Login
router.post('/login', loginUser);

// Example: protected test route
router.get('/me', protect, (req, res) => {
  res.json({ message: 'Auth route works!', user: req.user });
});

module.exports = router;
