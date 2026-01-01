<?php
include_once 'config/database.php';

$database = new Database();
$db = $database->getConnection();

// Create emergency contacts table
$sql_contacts = "CREATE TABLE IF NOT EXISTS emergency_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    contact_name VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    contact_email VARCHAR(100),
    relationship VARCHAR(50),
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

// Create emergency logs table
$sql_logs = "CREATE TABLE IF NOT EXISTS emergency_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'resolved', 'cancelled') DEFAULT 'active',
    reason TEXT,
    response_time_minutes INT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

// Create emergency hospital searches table
$sql_hospitals = "CREATE TABLE IF NOT EXISTS emergency_hospital_searches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    emergency_log_id INT NOT NULL,
    hospital_name VARCHAR(200),
    hospital_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    distance_km DECIMAL(5, 2),
    contact_phone VARCHAR(20),
    website VARCHAR(255),
    selected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (emergency_log_id) REFERENCES emergency_logs(id) ON DELETE CASCADE
)";

try {
    $db->exec($sql_contacts);
    $db->exec($sql_logs);
    $db->exec($sql_hospitals);
    
    echo "Emergency database tables created successfully!";
    
} catch(PDOException $e) {
    echo "Error creating tables: " . $e->getMessage();
}
?>