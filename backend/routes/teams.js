const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM teams ORDER BY created_at DESC');
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM teams WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json({ code: 200, data: rows[0] });
    } else {
      res.status(404).json({ code: 404, message: '球队不存在' });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, coach, contact, match_id, group_name } = req.body;
    const [result] = await db.query(
      'INSERT INTO teams (name, coach, contact, match_id, group_name) VALUES (?, ?, ?, ?, ?)',
      [name, coach, contact, match_id, group_name]
    );
    res.json({ code: 200, message: '球队创建成功', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, coach, contact, group_name, status, approved } = req.body;
    await db.query(
      'UPDATE teams SET name = ?, coach = ?, contact = ?, group_name = ?, status = ?, approved = ? WHERE id = ?',
      [name, coach, contact, group_name, status, approved, req.params.id]
    );
    res.json({ code: 200, message: '球队更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM teams WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '球队删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id/approve', async (req, res) => {
  try {
    const { approved } = req.body;
    await db.query('UPDATE teams SET approved = ? WHERE id = ?', [approved, req.params.id]);
    res.json({ code: 200, message: approved ? '审核通过' : '审核拒绝' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
