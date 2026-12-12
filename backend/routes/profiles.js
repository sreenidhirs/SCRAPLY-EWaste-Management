
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// GET LOGGED-IN USER PROFILE
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const [users] = await db.promise().query(
            `SELECT user_id, full_name, email, phone, role, account_status, created_at
             FROM users
             WHERE user_id = ?`,
            [req.user.user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User profile not found.'
            });
        }

        res.json({
            success: true,
            message: 'Profile retrieved successfully!',
            user: users[0]
        });

    } catch (error) {
        console.error('Profile fetch error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve profile.'
        });
    }
});


// UPDATE LOGGED-IN USER PROFILE
router.put('/me', authenticateToken, async (req, res) => {
    try {
        const { full_name, phone } = req.body;

        if (
            typeof full_name !== 'string' ||
            typeof phone !== 'string' ||
            !full_name.trim() ||
            !phone.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid name and phone number.'
            });
        }

        const [result] = await db.promise().query(
            `UPDATE users
             SET full_name = ?, phone = ?
             WHERE user_id = ?`,
            [
                full_name.trim(),
                phone.trim(),
                req.user.user_id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'User profile not found.'
            });
        }

        res.json({
            success: true,
            message: 'Profile updated successfully!'
        });

    } catch (error) {
        console.error('Profile update error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to update profile.'
        });
    }
});

module.exports = router;
