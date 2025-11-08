// controllers/authController.js
const db = require('../db');
const bcrypt = require('bcryptjs'); // Assuming you use bcrypt for security

// Handles rendering the login page
exports.getLoginPage = (req, res) => {
    res.render('login', { message: null }); // Assuming you use a view engine like EJS or Handlebars
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (user && await bcrypt.compare(password, user.password)) {
            // Successful login: Set the session
            req.session.user = { 
                id: user.id, 
                name: user.name, 
                role: user.role, 
                department: user.department 
            };
            
            // Redirect based on role
            switch (user.role) {
                case 'admin':
                    return res.redirect('/admin');
                case 'manager':
                    return res.redirect('/manager');
                case 'employee':
                    return res.redirect('/employee');
                default:
                    return res.redirect('/login');
            }
        } else {
            res.render('login', { message: 'Invalid email or password.' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).send('Server error during login.');
    }
};

exports.logout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.redirect('/');
        }
        res.clearCookie('connect.sid'); // Clears the session cookie
        res.redirect('/login');
    });
};