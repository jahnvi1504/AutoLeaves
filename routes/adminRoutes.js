// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware');

// All routes here require the user to be an Admin
router.get('/', isAdmin, adminController.getDashboard);
router.post('/user', isAdmin, adminController.createUser);
// POST /admin/user for updating user roles/departments

module.exports = router;