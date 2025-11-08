// routes/employeeRoutes.js
const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { isEmployee } = require('../middleware/authMiddleware');

router.get('/', isEmployee, employeeController.getDashboard);
router.post('/apply-leave', isEmployee, employeeController.applyLeave);

module.exports = router;