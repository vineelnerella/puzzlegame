const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/user/profile
// @desc    Get user profile data
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT id, name, email, total_score FROM users WHERE id = ?', [req.user.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = rows[0];
        res.json({
            name: user.name,
            totalScore: user.total_score
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
