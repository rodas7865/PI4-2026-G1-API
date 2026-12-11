const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (_req, res) => {
    try {
        const result = await db.query('SELECT * FROM tooth ORDER BY tooth_id');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching teeth:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { name } = req.body;
        const result = await db.query(
            'SELECT row_to_json(fn_create_tooth($1::VARCHAR(20))) AS tooth',
            [name]
        );
        res.status(201).json(result.rows[0].tooth);
    } catch (error) {
        console.error('Error creating tooth:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:toothId', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM tooth WHERE tooth_id = $1',
            [req.params.toothId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tooth not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching tooth:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.patch('/:toothId', async (req, res) => {
    try {
        const { name } = req.body;
        const result = await db.query(
            'SELECT row_to_json(fn_update_tooth($1::INTEGER,$2::VARCHAR(20))) AS tooth',
            [req.params.toothId, name]
        );
        if (!result.rows[0]?.tooth) {
            return res.status(404).json({ error: 'Tooth not found' });
        }
        res.json(result.rows[0].tooth);
    } catch (error) {
        console.error('Error updating tooth:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.delete('/:toothId', async (req, res) => {
    try {
        await db.query('CALL sp_remove_tooth($1::INTEGER)', [req.params.toothId]);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting tooth:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
