const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { match_id } = req.query;
    let query = 'SELECT s.*, t1.name as team1_name, t2.name as team2_name FROM schedules s LEFT JOIN teams t1 ON s.team1_id = t1.id LEFT JOIN teams t2 ON s.team2_id = t2.id';
    let params = [];
    if (match_id) {
      query += ' WHERE s.match_id = ?';
      params.push(match_id);
    }
    query += ' ORDER BY s.match_time, s.round_number';
    const [rows] = await db.query(query, params);
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM schedules WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json({ code: 200, data: rows[0] });
    } else {
      res.status(404).json({ code: 404, message: '赛程不存在' });
    }
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { match_id, team1_id, team2_id, match_time, venue, round_number, round_name } = req.body;
    const [result] = await db.query(
      'INSERT INTO schedules (match_id, team1_id, team2_id, match_time, venue, round_number, round_name) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [match_id, team1_id, team2_id, match_time, venue, round_number, round_name]
    );
    res.json({ code: 200, message: '赛程创建成功', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { team1_id, team2_id, match_time, venue, round_number, round_name, status } = req.body;
    await db.query(
      'UPDATE schedules SET team1_id = ?, team2_id = ?, match_time = ?, venue = ?, round_number = ?, round_name = ?, status = ? WHERE id = ?',
      [team1_id, team2_id, match_time, venue, round_number, round_name, status, req.params.id]
    );
    res.json({ code: 200, message: '赛程更新成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM schedules WHERE id = ?', [req.params.id]);
    res.json({ code: 200, message: '赛程删除成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/auto-generate', async (req, res) => {
  try {
    const { match_id } = req.body;
    const [teams] = await db.query('SELECT id FROM teams WHERE match_id = ? AND approved = 1', [match_id]);
    if (teams.length < 2) {
      return res.status(400).json({ code: 400, message: '参赛队伍不足' });
    }
    const schedules = [];
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        schedules.push([match_id, teams[i].id, teams[j].id, null, null, 1, '小组赛']);
      }
    }
    if (schedules.length > 0) {
      await db.query(
        'INSERT INTO schedules (match_id, team1_id, team2_id, match_time, venue, round_number, round_name) VALUES ?',
        [schedules]
      );
    }
    res.json({ code: 200, message: '赛程自动生成成功', data: { count: schedules.length } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
