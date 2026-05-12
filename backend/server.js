const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./config/database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '服务运行正常' });
});

const matchRoutes = require('./routes/matches');
const teamRoutes = require('./routes/teams');
const playerRoutes = require('./routes/players');
const scheduleRoutes = require('./routes/schedules');
const scoreRoutes = require('./routes/scores');

app.use('/api/matches', matchRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/scores', scoreRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在端口 ${PORT}`);
});
