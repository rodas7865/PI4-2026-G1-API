const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (_req, res) => {
    try {
        const result = await db.query('SELECT * FROM stage_index ORDER BY stage_index_id');
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching stage indexes:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:workTypeId', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM stage_index WHERE work_type_id = $1 ORDER BY stage_index_id',
            [req.params.workTypeId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching stage indexes by work type:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { workTypeId, stageId, index } = req.body;
        const result = await db.query(
            'SELECT row_to_json(fn_create_stage_index($1::INTEGER,$2::INTEGER,$3::INTEGER)) AS stage_index',
            [workTypeId, stageId, index]
        );
        res.status(201).json(result.rows[0].stage_index);
    } catch (error) {
        console.error('Error creating stage index:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/:stageIndexId', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM stage_index WHERE stage_index_id = $1',
            [req.params.stageIndexId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Stage index not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching stage index:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.patch('/:stageIndexId', async (req, res) => {
    try {
        const { workTypeId, stageId, index } = req.body;
        const result = await db.query(
            'SELECT row_to_json(fn_update_stage_index($1::INTEGER,$2::INTEGER,$3::INTEGER,$4::INTEGER)) AS stage_index',
            [req.params.stageIndexId, workTypeId, stageId, index]
        );
        if (!result.rows[0].stage_index) {
            return res.status(404).json({ error: 'Stage index not found' });
        }
        res.json(result.rows[0].stage_index);
    } catch (error) {
        console.error('Error updating stage index:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.delete('/:stageIndexId', async (req, res) => {
    try {
        await db.query('CALL sp_remove_stage_index($1::INTEGER)', [req.params.stageIndexId]);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting stage index:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;