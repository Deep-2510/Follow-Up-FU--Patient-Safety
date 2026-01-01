<?php
header('Content-Type: application/json');
include_once '../../config/database.php';
include_once '../../models/Emergency.php';

$database = new Database();
$db = $database->getConnection();

$emergency = new Emergency($db);

// Get parameters
$lat = $_GET['lat'] ?? null;
$lng = $_GET['lng'] ?? null;
$radius = $_GET['radius'] ?? 10; // Default 10km

if(!$lat || !$lng) {
    http_response_code(400);
    echo json_encode(["message" => "Latitude and longitude required"]);
    exit;
}

try {
    // Search using OpenStreetMap Nominatim API
    $hospitals = $emergency->searchNearbyHospitals($lat, $lng, $radius);
    
    echo json_encode([
        "success" => true,
        "count" => count($hospitals),
        "hospitals" => $hospitals
    ]);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to fetch hospitals",
        "error" => $e->getMessage()
    ]);
}
?>