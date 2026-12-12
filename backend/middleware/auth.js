
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];

        // Check whether token is provided
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication token is required.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Verify JWT token
        jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {
            if (error) {
                return res.status(403).json({
                    success: false,
                    message: 'Invalid or expired authentication token.'
                });
            }

            // Attach authenticated user details to request
            req.user = decoded;

            next();
        });

    } catch (error) {
        console.error('Authentication error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Authentication failed.'
        });
    }
};

module.exports = authenticateToken;
