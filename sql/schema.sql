
-- schema.sql
CREATE DATABASE IF NOT EXISTS agritech_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE agritech_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('farmer','member') NOT NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255),
  mobile VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  pin_code VARCHAR(20),
  village VARCHAR(150),
  taluk VARCHAR(150),
  dob DATE NULL,
  address VARCHAR(500) NULL,
  photo VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  crop_name VARCHAR(150) NOT NULL,
  days_completed INT DEFAULT 0,
  soil_type VARCHAR(100),
  temperature DECIMAL(6,2),
  moisture DECIMAL(6,2),
  npk VARCHAR(100),
  humidity DECIMAL(6,2),
  image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  from_user INT NOT NULL,
  to_user INT NOT NULL,
  message TEXT NOT NULL,
  is_reply TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (to_user)   REFERENCES users(id) ON DELETE CASCADE
);
