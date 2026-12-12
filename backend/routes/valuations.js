
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// POST: Estimate the value of a user's registered e-waste item
router.post('/estimate', authenticateToken, async (req, res) => {
    try {
        const { item_id } = req.body;

        // Validate item ID
        if (!item_id || !Number.isInteger(Number(item_id)) || Number(item_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid item ID is required.'
            });
        }

        // IMPORTANT: Verify that the item belongs to the logged-in user
        const [items] = await db.promise().query(
            `SELECT
                item_id,
                category,
                item_name,
                item_condition,
                quantity
             FROM items
             WHERE item_id = ? AND user_id = ?`,
            [Number(item_id), req.user.user_id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Item not found in your registered items.'
            });
        }

        const item = items[0];

        // Estimated value ranges based on category
        const categoryValues = {
            'mobile phones': { min: 1000, max: 12000 },
            'smartphones': { min: 1000, max: 12000 },
            'laptops': { min: 2000, max: 18000 },
            'computers': { min: 2000, max: 15000 },
            'televisions': { min: 1000, max: 10000 },
            'batteries': { min: 100, max: 1500 },
            'tablets': { min: 500, max: 7000 },
            'accessories': { min: 50, max: 1000 }
        };

        const category = String(item.category || '').trim().toLowerCase();

        const baseValue = categoryValues[category] || {
            min: 200,
            max: 3000
        };

        // Condition-based multipliers
        const conditionMultipliers = {
            'excellent': 1,
            'good': 0.8,
            'working': 0.8,
            'used': 0.6,
            'fair': 0.5,
            'poor': 0.3,
            'damaged': 0.15,
            'not working': 0.05
        };

        const condition = String(item.item_condition || '')
            .trim()
            .toLowerCase();

        const multiplier = conditionMultipliers[condition] || 0.5;
        const quantity = Number(item.quantity) || 1;

        const estimatedMin = Math.round(
            baseValue.min * multiplier * quantity
        );

        const estimatedMax = Math.round(
            baseValue.max * multiplier * quantity
        );

        // Save valuation record
        const [result] = await db.promise().query(
            `INSERT INTO item_valuations
                (item_id, estimated_min, estimated_max, valuation_status)
             VALUES (?, ?, ?, ?)`,
            [
                item.item_id,
                estimatedMin,
                estimatedMax,
                'Estimated'
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'E-waste value estimated successfully!',
            valuation: {
                valuation_id: result.insertId,
                item_id: item.item_id,
                item_name: item.item_name,
                category: item.category,
                condition: item.item_condition,
                quantity: quantity,
                estimated_min: estimatedMin,
                estimated_max: estimatedMax,
                valuation_status: 'Estimated'
            },
            note: 'This is an indicative estimate. The final value may vary after physical inspection.'
        });

    } catch (error) {
        console.error('Valuation Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to estimate item value.',
            error: error.message
        });
    }
});

module.exports = router;
