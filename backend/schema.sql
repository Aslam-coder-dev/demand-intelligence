-- Tables

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    role ENUM('user', 'company') NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    domain ENUM('software', 'hardware') NOT NULL
);

CREATE TABLE IF NOT EXISTS clusters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    domain ENUM('software', 'hardware') NOT NULL,
    demand_type ENUM('feature_missing', 'poor_experience', 'performance_issue', 'integration_gap', 'reliability_issue') NOT NULL,
    summary TEXT,
    demand_count INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS demands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    domain ENUM('software', 'hardware') NOT NULL,
    product_id INTEGER,
    demand_type ENUM('feature_missing', 'poor_experience', 'performance_issue', 'integration_gap', 'reliability_issue') NOT NULL,
    context VARCHAR(120),
    problem VARCHAR(120),
    impact VARCHAR(120),
    embedding JSON,
    cluster_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (cluster_id) REFERENCES clusters(id)
);

CREATE TABLE IF NOT EXISTS companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    domain ENUM('software', 'hardware') NOT NULL,
    keywords JSON
);
