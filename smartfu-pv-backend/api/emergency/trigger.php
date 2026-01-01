<?php
header('Content-Type: application/json');
include_once '../../config/database.php';
include_once '../../models/User.php';
include_once '../../models/Emergency.php';

$database = new Database();
$db = $database->getConnection();

$emergency = new Emergency($db);
$user = new User($db);

$data = json_decode(file_get_contents("php://input"));

// Validate required data
if(!isset($data->user_id) || !isset($data->reason)) {
    http_response_code(400);
    echo json_encode(["message" => "Missing required fields"]);
    exit;
}

try {
    // Start transaction
    $db->beginTransaction();
    
    // Create emergency log
    $emergency_log_id = $emergency->createEmergencyLog(
        $data->user_id,
        $data->latitude ?? null,
        $data->longitude ?? null,
        $data->reason
    );
    
    // Get user's emergency contacts
    $contacts = $emergency->getEmergencyContacts($data->user_id);
    
    // Send alerts to contacts
    $sent_alerts = [];
    foreach($contacts as $contact) {
        $alert_sent = $emergency->sendEmergencyAlert(
            $emergency_log_id,
            $contact['contact_phone'],
            $contact['contact_email'],
            $contact['contact_name'],
            $data->latitude ?? null,
            $data->longitude ?? null,
            $data->reason
        );
        
        if($alert_sent) {
            $sent_alerts[] = $contact['contact_name'];
        }
    }
    
    $db->commit();
    
    // Search for nearby hospitals
    $hospitals = [];
    if(isset($data->latitude) && isset($data->longitude)) {
        $hospitals = $emergency->searchNearbyHospitals(
            $data->latitude,
            $data->longitude,
            10 // 10km radius
        );
        
        // Save hospital search results
        foreach($hospitals as $hospital) {
            $emergency->saveHospitalSearch(
                $emergency_log_id,
                $hospital['name'],
                $hospital['address'],
                $hospital['lat'],
                $hospital['lon'],
                $hospital['distance'],
                $hospital['phone'] ?? null,
                $hospital['website'] ?? null
            );
        }
    }
    
    http_response_code(201);
    echo json_encode([
        "success" => true,
        "message" => "Emergency alert triggered successfully",
        "emergency_id" => $emergency_log_id,
        "alerts_sent_to" => $sent_alerts,
        "hospitals_found" => count($hospitals),
        "hospitals" => $hospitals
    ]);
    
} catch(Exception $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Failed to trigger emergency alert",
        "error" => $e->getMessage()
    ]);
}
?>