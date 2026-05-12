const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { schedule_id } = req.query;
    let query = 'SELECT sg.*, p.name as player_name, t.name as team_name FROM scores sg LEFT JOIN players p ON sg.player_id = p.id LEFT JOIN teams t ON sg.team_id = t.id';
    let params = [];
    if (schedule_id) {
      query += ' WHERE sg.schedule_id = ?';
      params.push(schedule_id);
    }
    const [rows] = await db.query(query, params);
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/record', async (req, res) => {
  try {
    const { schedule_id, team1_score, team2_score, winner_id } = req.body;
    await db.query(
      'UPDATE schedules SET team1_score = ?, team2_score = ?, winner_id = ?, status = "completed" WHERE id = ?',
      [team1_score, team2_score, winner_id, schedule_id]
    );
    if (winner_id) {
      await db.query(
        'INSERT INTO standings (team_id, match_id, wins, draws, losses, goals_for, goals_against, points) VALUES (?, (SELECT match_id FROM schedules WHERE id = ?), 1, 0, 0, ?, ?, 3) ON DUPLICATE KEY UPDATE wins = wins + 1, goals_for = goals_for + ?, goals_against = goals_against + ?, points = points + 3',
        [winner_id, schedule_id, team1_score, team2_score, team1_score, team2_score]
      );
    }
    res.json({ code: 200, message: '成绩录入成功' });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.post('/goal', async (req, res) => {
  try {
    const { schedule_id, player_id, team_id, goal_time } = req.body;
    const [result] = await db.query(
      'INSERT INTO scores (schedule_id, player_id, team_id, goal_time) VALUES (?, ?, ?, ?)',
      [schedule_id, player_id, team_id, goal_time]
    );
    res.json({ code: 200, message: '进球记录成功', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/standings/:match_id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT s.*, t.name as team_name FROM standings s LEFT JOIN teams t ON s.team_id = t.id WHERE s.match_id = ? ORDER BY s.points DESC, (s.goals_for - s.goals_against) DESC',
      [req.params.match_id]
    );
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

router.get('/player-stats/:match_id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT p.id, p.name, p.number, t.name as team_name, COUNT(sg.id) as goals FROM players p LEFT JOIN teams t ON p.team_id = t.id LEFT JOIN scores sg ON sg.player_id = p.id LEFT JOIN schedules sch ON sg.schedule_id = sch.id WHERE sch.match_id = ? GROUP BY p.id ORDER BY goals DESC',
      [req.params.match_id]
    );
    res.json({ code: 200, data: rows });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

module.exports = router;
