const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/:userId', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM worker_permissions_view WHERE user_id = $1`,
            [req.params.userId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching user permissions:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
