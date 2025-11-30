CREATE DATABASE IF NOT EXISTS memory_game;
USE memory_game;

-- Users table: stores unique users and their game stats
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    device_fingerprint VARCHAR(255) NOT NULL,
    completion_time INT DEFAULT NULL COMMENT 'Best completion time in seconds',
    total_games INT DEFAULT 0,
    last_played TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fingerprint (device_fingerprint),
    INDEX idx_completion_time (completion_time)
);
