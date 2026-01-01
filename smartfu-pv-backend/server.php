<?php
// Simple PHP server for emergency API
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$request_uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// Route requests
if (strpos($request_uri, '/api/emergency/hospitals') !== false && $method === 'GET') {
    // Get hospitals endpoint
    $lat = $_GET['lat'] ?? 43.25653;
    $lng = $_GET['lng'] ?? -79.87442;
    $radius = $_GET['radius'] ?? 10;
    
    // Mock hospital data - in production, use OpenStreetMap API
    $mockHospitals = [
        [
            'name' => 'Hamilton General Hospital',
            'address' => '237 Barton St E, Hamilton, ON L8L 2X2, Canada',
            'lat' => 43.2591,
            'lon' => -79.8504,
            'distance' => 2.1,
            'phone' => '+1 905-527-4322',
            'type' => 'hospital'
        ],
        [
            'name' => 'St. Joseph\'s Healthcare Hamilton',
            'address' => '50 Charlton Ave E, Hamilton, ON L8N 4A6, Canada',
            'lat' => 43.2507,
            'lon' => -79.8653,
            'distance' => 1.5,
            'phone' => '+1 905-522-4941',
            'type' => 'hospital'
        ]
    ];
    
    echo json_encode([
        'success' => true,
        'count' => count($mockHospitals),
        'hospitals' => $mockHospitals
    ]);
    
} elseif (strpos($request_uri, '/api/emergency/trigger') !== false && $method === 'POST') {
    // Trigger emergency endpoint
    $data = json_decode(file_get_contents('php://input'), true);
    
    echo json_encode([
        'success' => true,
        'message' => 'Emergency alert triggered successfully',
        'emergency_id' => time(),
        'alerts_sent_to' => ['John Doe', 'Jane Smith'],
        'hospitals_found' => 5
    ]);
    
} else {
    // 404 for unknown routes
    http_response_code(404);
    echo json_encode(['error' => 'Endpoint not found']);
}
?>