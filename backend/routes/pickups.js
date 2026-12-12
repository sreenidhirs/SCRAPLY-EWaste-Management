
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// Book a pickup
router.post('/', authenticateToken, async (req, res) => {
    const {
        address,
        pickup_date,
        time_slot,
        item_ids
    } = req.body;

    if (
        !address ||
        !pickup_date ||
        !time_slot ||
        !Array.isArray(item_ids) ||
        item_ids.length === 0 ||
        !item_ids.every(
            id => Number.isInteger(Number(id)) && Number(id) > 0
        )
    ) {
        return res.status(400).json({
            success: false,
            message: 'Please provide address, date, time slot and valid item IDs.'
        });
    }

    const uniqueItemIds = [...new Set(item_ids.map(Number))];

    if (uniqueItemIds.length !== item_ids.length) {
        return res.status(400).json({
            success: false,
            message: 'Duplicate item IDs are not allowed.'
        });
    }

    let connection;

    try {
        connection = await db.promise().getConnection();

        await connection.beginTransaction();

        const placeholders = uniqueItemIds.map(() => '?').join(',');

        // Check that all selected items belong to the logged-in user
        const [items] = await connection.query(
            `SELECT item_id
             FROM items
             WHERE item_id IN (${placeholders})
             AND user_id = ?
             FOR UPDATE`,
            [...uniqueItemIds, req.user.user_id]
        );

        if (items.length !== uniqueItemIds.length) {
            await connection.rollback();

            return res.status(403).json({
                success: false,
                message: 'Some items do not exist or do not belong to your account.'
            });
        }

        // Prevent already-booked items from being booked again
        const [bookedItems] = await connection.query(
            `SELECT item_id
             FROM pickup_request_items
             WHERE item_id IN (${placeholders})`,
            uniqueItemIds
        );

        if (bookedItems.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: 'One or more items are already assigned to a pickup.'
            });
        }

        const requestCode = 'EC-' + Date.now();

        // Create pickup request with the logged-in user's ID
        const [pickupResult] = await connection.query(
            `INSERT INTO pickup_requests
             (request_code, address, pickup_date, time_slot, user_id)
             VALUES (?, ?, ?, ?, ?)`,
            [
                requestCode,
                address,
                pickup_date,
                time_slot,
                req.user.user_id
            ]
        );

        const pickupId = pickupResult.insertId;

        // Link registered items to the pickup
        for (const itemId of uniqueItemIds) {
            await connection.query(
                `INSERT INTO pickup_request_items
                 (pickup_id, item_id)
                 VALUES (?, ?)`,
                [pickupId, itemId]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Pickup booked successfully!',
            pickup_id: pickupId,
            request_code: requestCode,
            user_id: req.user.user_id
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Pickup booking error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to book pickup.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

// Get pickup requests belonging to the logged-in user
router.get('/', authenticateToken, async (req, res) => {
    try {
        const isAdminOrCollector = ['admin', 'collector'].includes(
            String(req.user.role || '').toLowerCase()
        );

        const query = `
            SELECT
                p.pickup_id,
                p.request_code,
                p.address,
                p.pickup_date,
                p.time_slot,
                p.status,
                p.created_at,
                p.user_id,
                i.item_id,
                i.category,
                i.item_name,
                i.item_condition,
                i.quantity
            FROM pickup_requests p
            LEFT JOIN pickup_request_items pri
                ON p.pickup_id = pri.pickup_id
            LEFT JOIN items i
                ON pri.item_id = i.item_id
            ${isAdminOrCollector ? '' : 'WHERE p.user_id = ?'}
            ORDER BY p.created_at DESC
        `;

        const [pickups] = await db.promise().query(
            query,
            isAdminOrCollector ? [] : [req.user.user_id]
        );

        res.status(200).json({
            success: true,
            pickups
        });

    } catch (error) {
        console.error('Pickup retrieval error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch pickup requests.'
        });
    }
});

// Update pickup status (Admin / Collector only)
router.put('/:id/status', authenticateToken, async (req, res) => {
    try {
        const role = String(req.user.role || '').toLowerCase();

        if (!['admin', 'collector'].includes(role)) {
            return res.status(403).json({
                success: false,
                message: 'Only admins and collectors can update pickup status.'
            });
        }

        const pickupId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            'Requested',
            'Confirmed',
            'Collected',
            'Completed',
            'Cancelled'
        ];

        if (
            !Number.isInteger(pickupId) ||
            pickupId < 1 ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pickup ID or pickup status.'
            });
        }

        const [result] = await db.promise().query(
            `UPDATE pickup_requests
             SET status = ?
             WHERE pickup_id = ?`,
            [status, pickupId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Pickup request not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Pickup status updated successfully!'
        });

    } catch (error) {
        console.error('Pickup status update error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to update pickup status.'
        });
    }
});

module.exports = router;
