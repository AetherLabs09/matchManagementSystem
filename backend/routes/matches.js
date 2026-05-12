const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM matches ORDER BY created_at DESC');
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM matches WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json({ code: 200, data: rows[0] });
    } else {
      res.status(404).json({ code: 404, message: '赛事不存在' });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, match_time, location, match_type, team_quota } = req.body;
    const [result] = await db.query(
      'INSERT INTO matches (name, match_time, location, match_type, team_quota) VALUES (?, ?, ?, ?, ?)',
      [name, match_time, location, match_type, team_quota]
    );
    res.json({ code: 200, message: '赛事创建成功', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, match_time, location, match_type, team_quota, status } = req.body;
    await db.query(
      'UPDATE matches SET name = ?, match_time = ?, location = ?, match_type = ?, team_quota = ?, status = ? WHERE id = ?',
      [name, match_time, location, match_type, team_quota, status, req.params.id]
    );
    res.json({ code: 200, message: '赛事更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM matches WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '赛事删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
