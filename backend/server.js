
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const db = require('./config/db');

// Import all route files
const itemsRouter = require('./routes/items');
const pickupsRouter = require('./routes/pickups');
const usersRouter = require('./routes/users');
const profilesRouter = require('./routes/profiles');
const addressesRouter = require('./routes/addresses');
const valuationsRouter = require('./routes/valuations');
const dataSafetyRouter = require('./routes/dataSafety');
const paymentsRouter = require('./routes/payments');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/items', itemsRouter);
app.use('/api/pickups', pickupsRouter);
app.use('/api/users', usersRouter);
app.use('/api/profile', profilesRouter);
app.use('/api/addresses', addressesRouter);
app.use('/api/valuations', valuationsRouter);
app.use('/api/data-safety', dataSafetyRouter);
app.use('/api/payments', paymentsRouter);

// Root route
app.get('/', (req, res) => {
    res.send('E-Cycle Backend is running!');
});

// Database health check
app.get('/api/health', async (req, res) => {
    try {
        const [result] = await db.promise().query(
            'SELECT 1 AS result'
        );

        res.status(200).json({
            success: true,
            message: 'E-Cycle backend and MySQL connected successfully!',
            database: result[0].result
        });

    } catch (error) {
        console.error('Database health check failed:', error.message);

        res.status(500).json({
            success: false,
            message: 'Database connection failed.'
        });
    }
});

// Start server
const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(
        `E-Cycle server running on http://127.0.0.1:${PORT}`
    );
});

// Server error handling
server.on('error', (error) => {
    console.error('SERVER ERROR:', error);

    if (error.code === 'EADDRINUSE') {
        console.error(
            `Port ${PORT} is already in use. Stop the old server first.`
        );
    }
});
