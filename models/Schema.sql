CREATE DATABASE IF NOT EXISTS leave_management_db;
USE leave_management_db;


DROP TABLE IF EXISTS leave_requests;
DROP TABLE IF EXISTS users;


CREATE TABLE users (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(150) NOT NULL UNIQUE,
password VARCHAR(255) NOT NULL,
role ENUM('admin','manager','employee') NOT NULL,
department ENUM('IT','HR','Finance') NOT NULL,
total_leaves INT DEFAULT 20,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE leave_requests (
id INT AUTO_INCREMENT PRIMARY KEY,
employee_id INT NOT NULL,
start_date DATE NOT NULL,
end_date DATE NOT NULL,
days INT NOT NULL,
reason TEXT,
status ENUM('Pending','Approved','Declined') DEFAULT 'Pending',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE
);


-- Seed: create one admin account (change password after first run)
INSERT INTO users (name, email, password, role, department, total_leaves)
VALUES ('Admin User', 'admin@example.com', '$2a$10$exampleplaceholderhashxxxxx', 'admin', 'HR', 20);


-- NOTE: Replace the placeholder hashed password with a real bcrypt hash or create admin via API.