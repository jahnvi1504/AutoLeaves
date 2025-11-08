import express from 'express';
import * as sessionModule from 'express-session';
const session = sessionModule.default;
import path from 'path'; // Import the path module normally
import { fileURLToPath } from 'url'; // <<< FIX 1: fileURLToPath is from the 'url' module
import { dirname } from 'path'; // <<< FIX 2: dirname is from the 'path' module

import 'dotenv/config'; // Correct way to load .env in ESM

// ESM way to get __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Route Imports (Must include .js extension)
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import managerRoutes from './routes/managerRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

// Set View Engine
app.set('view engine', 'ejs'); 
app.set('views', path.join(__dirname, 'public'));

// Static files (using the defined __dirname)
app.use(express.static(path.join(__dirname, 'public'))); 

// Route Handlers
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/manager', managerRoutes);
app.use('/employee', employeeRoutes);

// Simple Home Redirect
app.get('/', (req, res) => {
    if (req.session.user) {
        return res.redirect(`/${req.session.user.role}`);
    }
    res.redirect('/login');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});