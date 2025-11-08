// controllers/adminController.js
const db = require('../db');
const bcrypt = require('bcryptjs'); 

exports.getDashboard = async (req, res) => {
    try {
        // Fetch all users
        const [users] = await db.execute('SELECT id, name, email, role, department, total_leaves FROM users');
        
        // Fetch all leave requests (joined with user names)
        const [leaves] = await db.execute(
            `SELECT 
                lr.*, u.name AS employee_name, u.department 
            FROM leave_requests lr
            JOIN users u ON lr.employee_id = u.id
            ORDER BY lr.start_date DESC`
        );

        res.render('admin', { users: users, allLeaves: leaves });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).send('Server error loading admin dashboard.');
    }
};

exports.createUser = async (req, res) => {
    const { name, email, password, role, department } = req.body;
    
    // Hash the default password for security
    const hashedPassword = await bcrypt.hash(password, 10);
    const initialLeaves = 20; // Requirement: 20 paid leaves a year

    try {
        await db.execute(
            'INSERT INTO users (name, email, password, role, department, total_leaves) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, role, department, initialLeaves]
        );
        res.redirect('/admin?success=User created successfully.');
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.redirect('/admin?error=Email already exists.');
        }
        console.error('Create user error:', error);
        res.status(500).send('Server error creating user.');
    }
};

// ... You would also need an exports.updateUser for changing roles/departments/leaves