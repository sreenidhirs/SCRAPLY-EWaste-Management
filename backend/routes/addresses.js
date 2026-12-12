
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// 1. ADD NEW ADDRESS
router.post('/', authenticateToken, async (req, res) => {
    const connection = await db.promise().getConnection();

    try {
        const {
            address_line,
            city,
            state,
            pincode,
            is_default
        } = req.body;

        if (
            typeof address_line !== 'string' ||
            typeof city !== 'string' ||
            !address_line.trim() ||
            !city.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Address line and city are required.'
            });
        }

        await connection.beginTransaction();

        if (is_default === true) {
            await connection.query(
                'UPDATE addresses SET is_default = 0 WHERE user_id = ?',
                [req.user.user_id]
            );
        }

        const [result] = await connection.query(
            `INSERT INTO addresses
             (user_id, address_line, city, state, pincode, is_default)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                req.user.user_id,
                address_line.trim(),
                city.trim(),
                state || null,
                pincode || null,
                is_default === true ? 1 : 0
            ]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Address added successfully!',
            address_id: result.insertId
        });

    } catch (error) {
        await connection.rollback();

        console.error('Add address error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to add address.'
        });

    } finally {
        connection.release();
    }
});


// 2. GET ALL SAVED ADDRESSES
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [addresses] = await db.promise().query(
            `SELECT * FROM addresses
             WHERE user_id = ?
             ORDER BY is_default DESC, created_at DESC`,
            [req.user.user_id]
        );

        res.json({
            success: true,
            addresses
        });

    } catch (error) {
        console.error('Fetch addresses error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch addresses.'
        });
    }
});


// 3. UPDATE AN ADDRESS
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const {
            address_line,
            city,
            state,
            pincode
        } = req.body;

        if (
            typeof address_line !== 'string' ||
            typeof city !== 'string' ||
            !address_line.trim() ||
            !city.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Address line and city are required.'
            });
        }

        const [result] = await db.promise().query(
            `UPDATE addresses
             SET address_line = ?, city = ?, state = ?, pincode = ?
             WHERE address_id = ? AND user_id = ?`,
            [
                address_line.trim(),
                city.trim(),
                state || null,
                pincode || null,
                req.params.id,
                req.user.user_id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        }

        res.json({
            success: true,
            message: 'Address updated successfully!'
        });

    } catch (error) {
        console.error('Update address error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to update address.'
        });
    }
});


// 4. DELETE AN ADDRESS
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const [result] = await db.promise().query(
            `DELETE FROM addresses
             WHERE address_id = ? AND user_id = ?`,
            [req.params.id, req.user.user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        }

        res.json({
            success: true,
            message: 'Address deleted successfully!'
        });

    } catch (error) {
        console.error('Delete address error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to delete address.'
        });
    }
});


// 5. SET DEFAULT ADDRESS
router.patch('/:id/default', authenticateToken, async (req, res) => {
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        const [addresses] = await connection.query(
            `SELECT address_id FROM addresses
             WHERE address_id = ? AND user_id = ?
             FOR UPDATE`,
            [req.params.id, req.user.user_id]
        );

        if (addresses.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Address not found.'
            });
        }

        await connection.query(
            'UPDATE addresses SET is_default = 0 WHERE user_id = ?',
            [req.user.user_id]
        );

        await connection.query(
            `UPDATE addresses SET is_default = 1
             WHERE address_id = ? AND user_id = ?`,
            [req.params.id, req.user.user_id]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Default address updated successfully!'
        });

    } catch (error) {
        await connection.rollback();

        console.error('Default address error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to set default address.'
        });

    } finally {
        connection.release();
    }
});

module.exports = router;
