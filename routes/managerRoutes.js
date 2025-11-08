// routes/managerRoutes.js
const express = require('express');
const router = express.Router();
const managerController = require('../controllers/managerController');
const { isManager } = require('../middleware/authMiddleware');

router.get('/', isManager, managerController.getDashboard);
router.post('/update-leave-status', isManager, managerController.updateLeaveStatus);

module.exports = router;