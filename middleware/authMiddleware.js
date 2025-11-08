// middleware/authMiddleware.js

function isLoggedIn(req, res, next) {
    if (req.session.user) {
        return next();
    }
    // Set a flash message or redirect directly
    return res.redirect('/login');
}

function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    return res.status(403).send('Access Denied: Admin required.');
}

function isManager(req, res, next) {
    if (req.session.user && req.session.user.role === 'manager') {
        return next();
    }
    return res.status(403).send('Access Denied: Manager required.');
}

function isEmployee(req, res, next) {
    if (req.session.user && req.session.user.role === 'employee') {
        return next();
    }
    return res.status(403).send('Access Denied: Employee required.');
}

module.exports = {
    isLoggedIn,
    isAdmin,
    isManager,
    isEmployee
};