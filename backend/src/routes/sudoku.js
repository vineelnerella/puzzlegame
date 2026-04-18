const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/sudoku
// @desc    Get a random sudoku puzzle by difficulty
router.get('/', async (req, res) => {
    const { difficulty } = req.query; // 'easy', 'medium', 'hard'

    try {
        const query = difficulty 
            ? 'SELECT id, puzzle_data, difficulty FROM sudoku_puzzles WHERE difficulty = ? ORDER BY RAND() LIMIT 1'
            : 'SELECT id, puzzle_data, difficulty FROM sudoku_puzzles ORDER BY RAND() LIMIT 1';
        
        const params = difficulty ? [difficulty] : [];
        const [rows] = await db.execute(query, params);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'No puzzles found' });
        }

        const puzzle = rows[0];
        res.json({
            id: puzzle.id,
            difficulty: puzzle.difficulty,
            puzzle: JSON.parse(puzzle.puzzle_data)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/sudoku/submit
// @desc    Submit sudoku solution and get score
router.post('/submit', authMiddleware, async (req, res) => {
    const { puzzleId, solution, timeTaken } = req.body;
    const userId = req.user.id;

    try {
        // Fetch original puzzle solution
        const [rows] = await db.execute('SELECT solution, difficulty FROM sudoku_puzzles WHERE id = ?', [puzzleId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Puzzle not found' });
        }

        const puzzle = rows[0];
        const correctSolution = JSON.parse(puzzle.solution);

        // Compare solutions
        const isCorrect = JSON.stringify(solution) === JSON.stringify(correctSolution);

        if (!isCorrect) {
            return res.json({ correct: false, message: 'Incorrect solution', score: 0 });
        }

        // Calculate score
        let basePoints = 50;
        if (puzzle.difficulty === 'medium') basePoints = 100;
        if (puzzle.difficulty === 'hard') basePoints = 150;

        // Simple time penalty: 1 point off every 10 seconds, minimum points = base / 2
        const penalty = Math.floor(timeTaken / 10);
        const finalScore = Math.max(basePoints - penalty, Math.floor(basePoints / 2));

        // Save score
        await db.execute(
            'INSERT INTO scores (user_id, score, time_taken, difficulty) VALUES (?, ?, ?, ?)',
            [userId, finalScore, timeTaken, puzzle.difficulty]
        );

        // Update user total score
        await db.execute('UPDATE users SET total_score = total_score + ? WHERE id = ?', [finalScore, userId]);

        res.json({
            correct: true,
            score: finalScore
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
