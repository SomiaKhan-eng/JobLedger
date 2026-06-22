CREATE DATABASE jobledger;
USE jobledger;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  company VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  status ENUM('applied', 'interview', 'offered', 'rejected') DEFAULT 'applied',
  deadline DATE,
  job_description TEXT,
  notes TEXT,
  cv_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE ai_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  user_id INT NOT NULL,
  match_percentage INT,
  missing_skills TEXT,
  suggestions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
USE jobledger;
SELECT * FROM users;

ALTER TABLE users 
ADD COLUMN linkedin VARCHAR(255),
ADD COLUMN github VARCHAR(255),
ADD COLUMN cv_url VARCHAR(255);