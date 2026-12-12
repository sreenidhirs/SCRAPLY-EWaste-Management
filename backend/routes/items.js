
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// Register a new e-waste item
router.post('/', authenticateToken, async (req, res) => {
    try {
        const {
            category,
            item_name,
            item_condition,
            quantity
        } = req.body;

        if (
            !category ||
            !item_name ||
            !item_condition ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid item details.'
            });
        }

        const sql = `
            INSERT INTO items
            (category, item_name, item_condition, quantity, user_id)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.promise().query(sql, [
            category,
            item_name,
            item_condition,
            Number(quantity),
            req.user.user_id
        ]);

        res.status(201).json({
            success: true,
            message: 'E-waste item registered successfully!',
            item_id: result.insertId,
            user_id: req.user.user_id
        });

    } catch (error) {
        console.error('Item registration error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to register item.'
        });
    }
});

// Get items belonging to the logged-in user
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [items] = await db.promise().query(
            `SELECT *
             FROM items
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.user_id]
        );

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error('Item retrieval error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch items.'
        });
    }
});

module.exports = router;
