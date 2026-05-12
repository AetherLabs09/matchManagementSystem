ALTER USER 'root'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('');
FLUSH PRIVILEGES;

CREATE DATABASE IF NOT EXISTS ball_match_system;
USE ball_match_system;

CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '赛事名称',
    match_time DATETIME COMMENT '比赛时间',
    location VARCHAR(200) COMMENT '比赛地点',
    match_type VARCHAR(50) COMMENT '赛事类型',
    team_quota INT DEFAULT 0 COMMENT '参赛队伍名额',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态: pending, ongoing, completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '球队名称',
    coach VARCHAR(50) COMMENT '教练',
    contact VARCHAR(50) COMMENT '联系方式',
    match_id INT COMMENT '所属赛事',
    group_name VARCHAR(20) COMMENT '分组名称',
    approved TINYINT DEFAULT 0 COMMENT '是否审核通过',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '球员姓名',
    number INT COMMENT '球衣号码',
    position VARCHAR(20) COMMENT '位置',
    team_id INT COMMENT '所属球队',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT COMMENT '所属赛事',
    team1_id INT COMMENT '主队',
    team2_id INT COMMENT '客队',
    match_time DATETIME COMMENT '比赛时间',
    venue VARCHAR(100) COMMENT '比赛场地',
    round_number INT COMMENT '轮次',
    round_name VARCHAR(50) COMMENT '轮次名称',
    team1_score INT DEFAULT 0 COMMENT '主队得分',
    team2_score INT DEFAULT 0 COMMENT '客队得分',
    winner_id INT COMMENT '获胜队伍',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '状态: pending, ongoing, completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE SET NULL,
    FOREIGN KEY (team1_id) REFERENCES teams(id) ON DELETE SET NULL,
    FOREIGN KEY (team2_id) REFERENCES teams(id) ON DELETE SET NULL,
    FOREIGN KEY (winner_id) REFERENCES teams(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS scores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT COMMENT '赛程ID',
    player_id INT COMMENT '进球球员',
    team_id INT COMMENT '球队',
    goal_time INT COMMENT '进球时间(分钟)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE SET NULL,
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE SET NULL,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS standings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    team_id INT COMMENT '球队',
    match_id INT COMMENT '赛事',
    wins INT DEFAULT 0 COMMENT '胜场',
    draws INT DEFAULT 0 COMMENT '平场',
    losses INT DEFAULT 0 COMMENT '负场',
    goals_for INT DEFAULT 0 COMMENT '进球数',
    goals_against INT DEFAULT 0 COMMENT '失球数',
    points INT DEFAULT 0 COMMENT '积分',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_team_match (team_id, match_id),
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE SET NULL
);

INSERT INTO matches (name, match_time, location, match_type, team_quota, status) VALUES
('2024年春季足球联赛', '2024-03-01 09:00:00', '市体育中心', '足球', 8, 'pending'),
('2024年篮球锦标赛', '2024-04-15 14:00:00', '大学体育馆', '篮球', 16, 'pending');

INSERT INTO teams (name, coach, contact, match_id, group_name, approved, status) VALUES
('雄鹰队', '张教练', '13800138001', 1, 'A组', 1, 'approved'),
('猛虎队', '李教练', '13800138002', 1, 'A组', 1, 'approved'),
('飞龙队', '王教练', '13800138003', 1, 'B组', 1, 'approved'),
('烈马队', '赵教练', '13800138004', 1, 'B组', 1, 'approved');

INSERT INTO players (name, number, position, team_id) VALUES
('张三', 10, '前锋', 1),
('李四', 7, '中场', 1),
('王五', 5, '后卫', 1),
('赵六', 1, '门将', 1),
('钱七', 9, '前锋', 2),
('孙八', 8, '中场', 2),
('周九', 4, '后卫', 2),
('吴十', 12, '门将', 2);
