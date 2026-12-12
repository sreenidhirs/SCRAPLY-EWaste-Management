
USE ecycle_db;

-- 1. User accounts
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255),
    role VARCHAR(30) NOT NULL DEFAULT 'user',
    account_status VARCHAR(30) NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Saved user addresses
CREATE TABLE IF NOT EXISTS addresses (
    address_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    pincode VARCHAR(15),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- 3. Collector profiles
CREATE TABLE IF NOT EXISTS collectors (
    collector_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    service_area VARCHAR(150) NOT NULL,
    availability_status VARCHAR(30) DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- 4. Assign collectors to pickup requests
CREATE TABLE IF NOT EXISTS collector_assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    pickup_id INT NOT NULL UNIQUE,
    collector_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assignment_status VARCHAR(30) DEFAULT 'Assigned',
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(pickup_id),
    FOREIGN KEY (collector_id) REFERENCES collectors(collector_id)
);

-- 5. Item valuation records
CREATE TABLE IF NOT EXISTS item_valuations (
    valuation_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    estimated_min DECIMAL(10,2) DEFAULT 0,
    estimated_max DECIMAL(10,2) DEFAULT 0,
    final_value DECIMAL(10,2),
    valuation_status VARCHAR(30) DEFAULT 'Estimated',
    inspection_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(item_id)
);

-- 6. Seller payment records
CREATE TABLE IF NOT EXISTS payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    pickup_id INT NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    payment_method VARCHAR(50),
    payment_status VARCHAR(30) DEFAULT 'Pending',
    transaction_reference VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at DATETIME,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(pickup_id)
);

-- 7. Data safety and device erasure records
CREATE TABLE IF NOT EXISTS data_safety_records (
    safety_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    backup_confirmed BOOLEAN DEFAULT FALSE,
    reset_confirmed BOOLEAN DEFAULT FALSE,
    erasure_status VARCHAR(40) DEFAULT 'Not Started',
    certificate_reference VARCHAR(150),
    notes TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(item_id)
);

-- 8. Device lifecycle history
CREATE TABLE IF NOT EXISTS device_lifecycle (
    lifecycle_id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    lifecycle_stage VARCHAR(50) NOT NULL,
    notes TEXT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(item_id)
);

-- 9. User notifications
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Helpful indexes
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_valuations_item ON item_valuations(item_id);
CREATE INDEX idx_lifecycle_item ON device_lifecycle(item_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
