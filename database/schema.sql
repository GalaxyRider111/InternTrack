-- InternTrack Schema, Stage 10
-- Runs automatically on the first startup of the MariaDB container
-- (mounted in /docker-entrypoint-initdb.d via docker-compose.yml)

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS interntrack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE interntrack;

DROP TABLE IF EXISTS internships;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE internships (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NULL,
  title VARCHAR(100) NOT NULL,
  applied BOOLEAN NOT NULL DEFAULT FALSE,
  demand ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  company VARCHAR(100) NOT NULL DEFAULT '',
  workMode ENUM('remote', 'hybrid', 'on-site') NOT NULL DEFAULT 'hybrid',
  cvMatch TINYINT UNSIGNED NOT NULL DEFAULT 0,
  deadline VARCHAR(100) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_internships_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_internships_category
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
  INDEX idx_internships_user (user_id)
);

-- Initial seed data
INSERT INTO categories (name) VALUES ('IT'), ('Legal'), ('CNC & Engineering');

-- Stage 10: demo user; authentication arrives in Stage 11
INSERT INTO users (id, name, email, password_hash)
VALUES (1, 'Demo Student', 'demo@interntrack.local', 'not-set-until-s11');

INSERT INTO internships (user_id, category_id, title, applied, demand, company, workMode, cvMatch, deadline) VALUES
  (1, 1, 'Junior Frontend Developer', FALSE, 'high', 'Bitdefender', 'hybrid', 88, '5 days left'),
  (1, 3, 'CNC Machine Operator Intern', TRUE, 'medium', 'Bosch', 'on-site', 62, 'Expired'),
  (1, 2, 'Legal Assistant Intern', FALSE, 'low', 'CMS Law', 'on-site', 74, '12 days left'),
  (1, NULL, 'Data Analyst Intern', FALSE, 'medium', 'Endava', 'remote', 81, '10 days left');
