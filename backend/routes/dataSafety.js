
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// GET: Retrieve data safety records belonging to the logged-in user
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [records] = await db.promise().query(
            `SELECT
                ds.safety_id,
                ds.item_id,
                i.item_name,
                i.category,
                ds.backup_confirmed,
                ds.reset_confirmed,
                ds.erasure_status,
                ds.certificate_reference,
                ds.notes,
                ds.updated_at
             FROM data_safety_records ds
             INNER JOIN items i
                ON ds.item_id = i.item_id
             WHERE i.user_id = ?
             ORDER BY ds.updated_at DESC`,
            [req.user.user_id]
        );

        return res.status(200).json({
            success: true,
            count: records.length,
            records: records
        });

    } catch (error) {
        console.error('Data Safety Fetch Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve data safety records.',
            error: error.message
        });
    }
});


// POST: Create or update a data safety checklist
router.post('/update', authenticateToken, async (req, res) => {
    try {
        const {
            item_id,
            backup_confirmed,
            reset_confirmed,
            notes
        } = req.body;

        // Validate item ID
        if (
            !item_id ||
            !Number.isInteger(Number(item_id)) ||
            Number(item_id) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid item ID is required.'
            });
        }

        // Validate confirmation values
        if (
            typeof backup_confirmed !== 'boolean' ||
            typeof reset_confirmed !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Backup and reset confirmations must be true or false.'
            });
        }

        // Backup must be confirmed before reset
        if (reset_confirmed && !backup_confirmed) {
            return res.status(400).json({
                success: false,
                message: 'Please confirm your data backup before confirming the device reset.'
            });
        }

        // IMPORTANT: Verify item ownership before changing any safety record
        const [items] = await db.promise().query(
            `SELECT item_id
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

        // Determine checklist status
        let erasureStatus = 'Not Started';

        if (backup_confirmed || reset_confirmed) {
            erasureStatus = 'In Progress';
        }

        if (backup_confirmed && reset_confirmed) {
            erasureStatus = 'Ready for Collection';
        }

        const cleanNotes = typeof notes === 'string'
            ? notes.trim()
            : '';

        // Check whether a safety record already exists
        const [existingRecords] = await db.promise().query(
            `SELECT safety_id
             FROM data_safety_records
             WHERE item_id = ?
             LIMIT 1`,
            [Number(item_id)]
        );

        if (existingRecords.length > 0) {
            // Update existing record
            await db.promise().query(
                `UPDATE data_safety_records
                 SET
                    backup_confirmed = ?,
                    reset_confirmed = ?,
                    erasure_status = ?,
                    notes = ?,
                    updated_at = CURRENT_TIMESTAMP
                 WHERE item_id = ?`,
                [
                    backup_confirmed,
                    reset_confirmed,
                    erasureStatus,
                    cleanNotes,
                    Number(item_id)
                ]
            );

        } else {
            // Insert a new record
            await db.promise().query(
                `INSERT INTO data_safety_records
                    (
                        item_id,
                        backup_confirmed,
                        reset_confirmed,
                        erasure_status,
                        notes
                    )
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    Number(item_id),
                    backup_confirmed,
                    reset_confirmed,
                    erasureStatus,
                    cleanNotes
                ]
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Data safety checklist updated successfully!',
            safety: {
                item_id: Number(item_id),
                backup_confirmed,
                reset_confirmed,
                erasure_status: erasureStatus,
                notes: cleanNotes
            }
        });

    } catch (error) {
        console.error('Data Safety Update Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update data safety checklist.',
            error: error.message
        });
    }
});

module.exports = router;
