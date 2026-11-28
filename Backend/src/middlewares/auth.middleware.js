
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../model/tokenBlackListing.model');
const userModel = require('../model/user.model');




async function verifyToken(req, res, next) {
    
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: 'Unauthorized. Please login first.'
            });
        }

        // 1. Check whether token is blacklisted
        const isTokenBlackListed = await tokenBlacklistModel.findOne({
            token
        });

        if (isTokenBlackListed) {
            res.clearCookie('token');

            return res.status(401).json({
                message: 'Invalid token. Please login again.'
            });
        }

        // 2. Verify JWT
        const decoded = jwt.verify(token, process.env.jwt_SECRET);

        // 3. Find user in database
        const user = await userModel.findById(decoded.id);

        if (!user) {
            res.clearCookie('token');

            return res.status(401).json({
                message: 'You do not exist. Please register yourself.'
            });
        }

        // 4. Check whether email has changed
        if (
            user.email.trim() !==
            decoded.email.trim()
        ) {
            res.clearCookie('token');

            return res.status(401).json({
                message: 'Your email has changed. Please login again.'
            });
        }

        // 5. Attach latest user details to request
        req.user = user;

        next();

    } catch (error) {
        res.clearCookie('token');

        return res.status(401).json({
            message: 'Invalid or expired token. Please login again.'
        });
    }
}

module.exports = { verifyToken };
