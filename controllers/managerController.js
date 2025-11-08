// controllers/managerController.js
const db = require('../db');
const { sendLeaveStatusEmail } = require('../services/emailService');
const { calculateDays } = require('../utils/helpers');

exports.getDashboard = async (req, res) => {
    const managerDepartment = req.session.user.department;
    try {
        // Fetch pending leave requests from employees in the manager's department
        const [leaveRows] = await db.execute(
            `SELECT 
                lr.*, u.name AS employee_name, u.email AS employee_email 
            FROM leave_requests lr
            JOIN users u ON lr.employee_id = u.id
            WHERE u.department = ? AND lr.status = 'Pending'
            ORDER BY lr.start_date ASC`,
            [managerDepartment]
        );

        res.render('manager', { 
            pendingLeaves: leaveRows 
        });
    } catch (error) {
        console.error('Manager dashboard error:', error);
        res.status(500).send('Server error loading manager dashboard.');
    }
};

exports.updateLeaveStatus = async (req, res) => {
    const { request_id, new_status } = req.body; // new_status will be 'Approved' or 'Declined'
    const managerDepartment = req.session.user.department;

    try {
        // 1. Get the request details to check department and days
        const [reqRows] = await db.execute(
            `SELECT 
                lr.*, u.department, u.total_leaves, u.email 
            FROM leave_requests lr
            JOIN users u ON lr.employee_id = u.id
            WHERE lr.id = ?`,
            [request_id]
        );
        const request = reqRows[0];
        
        if (!request || request.department !== managerDepartment) {
            return res.status(403).send('Error: Request not found or not in your department.');
        }

        const daysRequested = calculateDays(request.start_date, request.end_date);
        
        // 2. Update the leave request status
        await db.execute(
            'UPDATE leave_requests SET status = ? WHERE id = ?',
            [new_status, request_id]
        );

        // 3. Handle leave deduction and email on approval
        if (new_status === 'Approved') {
            const newLeaves = request.total_leaves - daysRequested;

            if (newLeaves < 0) {
                 // Should not happen if checked during application, but good to guard against
                 return res.redirect('/manager?error=Cannot approve: Leaves already overdrawn.');
            }
            
            // Deduct leaves from employee's total
            await db.execute(
                'UPDATE users SET total_leaves = ? WHERE id = ?',
                [newLeaves, request.employee_id]
            );

            // Send Approval Email (ASYNC - doesn't block the response)
            sendLeaveStatusEmail(request.email, 'Approved', request.start_date, request.end_date);

        } else if (new_status === 'Declined') {
             // Send Decline Email (ASYNC)
             sendLeaveStatusEmail(request.email, 'Declined', request.start_date, request.end_date);
        }

        res.redirect('/manager?success=Leave status updated and email sent.');
    } catch (error) {
        console.error('Update leave status error:', error);
        res.status(500).send('Server error updating leave status.');
    }
};