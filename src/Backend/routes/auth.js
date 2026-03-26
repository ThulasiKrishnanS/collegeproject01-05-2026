const express = require('express');
const router = express.Router();
require('dotenv').config();

router.post('/login', (req, res) => {
    const { username, password, role } = req.body;
    console.log('Login attempt:', { username, role }); // For debugging

    // Input validation
    if (!username || !password || !role) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    // Admin login
    if (role === 'admin') {
        // Compare with trimmed values
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@nec.edu.in';
        const adminPassword = 'admin123';
        const isValidEmail = username.trim() === adminEmail;
        const isValidPassword = password.trim() === adminPassword;

        console.log('Admin validation:', { isValidEmail, isValidPassword }); // For debugging

        if (isValidEmail && isValidPassword) {
            return res.json({
                success: true,
                message: 'Admin login successful',
                adminInfo: {
                    email: username
                }
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Invalid admin credentials'
        });
    }

    // Driver login
    if (role === 'driver') {
        const connection = req.app.locals.connection;
        const query = 'SELECT * FROM driver WHERE staffcode = ?';

        connection.query(query, [username], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            const driverPassword = process.env.DRIVER_PASSWORD || 'driver123';
            if (results.length > 0 && password === driverPassword) {
                return res.json({
                    success: true,
                    message: 'Driver login successful',
                    driverInfo: {
                        staffcode: results[0].staffcode,
                        vehicleId: results[0].vehicleid
                    }
                });
            }

            return res.status(401).json({
                success: false,
                message: 'Invalid driver credentials'
            });
        });
    }
});

module.exports = router;