// controllers/employeeController.js
const db = require('../db');
const { calculateDays } = require('../utils/helpers'); // Assuming a helper for date calculation

exports.getDashboard = async (req, res) => {
    const employeeId = req.session.user.id;
    try {
        // Fetch user data (especially current leaves)
        const [userRows] = await db.execute('SELECT * FROM users WHERE id = ?', [employeeId]);
        const user = userRows[0];

        // Fetch their leave requests
        const [leaveRows] = await db.execute(
            'SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY start_date DESC', 
            [employeeId]
        );

        res.render('employee', { 
            user: user, 
            leaves: leaveRows 
        });
    } catch (error) {
        console.error('Employee dashboard error:', error);
        res.status(500).send('Server error loading dashboard.');
    }
};

exports.applyLeave = async (req, res) => {
    const { start_date, end_date, reason } = req.body;
    const employeeId = req.session.user.id;
    const daysRequested = calculateDays(start_date, end_date); // Helper function

    try {
        // 1. Check available leaves
        const [userRows] = await db.execute('SELECT total_leaves FROM users WHERE id = ?', [employeeId]);
        const availableLeaves = userRows[0].total_leaves;

        if (daysRequested > availableLeaves) {
            // Flash message or similar error handling in a real app
            return res.redirect('/employee?error=Insufficient leaves available.'); 
        }

        // 2. Insert new request
        await db.execute(
            'INSERT INTO leave_requests (employee_id, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?)',
            [employeeId, start_date, end_date, reason, 'Pending']
        );

        res.redirect('/employee?success=Leave request submitted successfully.');
    } catch (error) {
        console.error('Apply leave error:', error);
        res.status(500).send('Server error submitting leave request.');
    }
};