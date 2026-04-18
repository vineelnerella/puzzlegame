const express = require('express');
const db = require('../db');

const router = express.Router();

// @route   GET /api/leaderboard
// @desc    Get top users by total score
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT name, total_score as score FROM users ORDER BY total_score DESC LIMIT 10'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
