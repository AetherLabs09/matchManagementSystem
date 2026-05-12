const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { team_id } = req.query;
    let query = 'SELECT * FROM players';
    let params = [];
    if (team_id) {
      query += ' WHERE team_id = ?';
      params.push(team_id);
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM players WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json({ code: 200, data: rows[0] });
    } else {
      res.status(404).json({ code: 404, message: '球员不存在' });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, number, position, team_id } = req.body;
    const [result] = await db.query(
      'INSERT INTO players (name, number, position, team_id) VALUES (?, ?, ?, ?)',
      [name, number, position, team_id]
    );
    res.json({ code: 200, message: '球员添加成功', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, number, position } = req.body;
    await db.query(
      'UPDATE players SET name = ?, number = ?, position = ? WHERE id = ?',
      [name, number, position, req.params.id]
    );
    res.json({ code: 200, message: '球员更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM players WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '球员删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
