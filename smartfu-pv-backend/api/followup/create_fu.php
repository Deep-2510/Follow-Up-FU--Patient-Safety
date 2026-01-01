<?php
header('Content-Type: application/json');
include_once '../../config/database.php';
include_once '../../models/FollowUp.php';

$database = new Database();
$db = $database->getConnection();

$followup = new FollowUp($db);

$data = json_decode(file_get_contents("php://input"));

$followup->case_id = $data->case_id;
$followup->patient_id = $data->patient_id;
$followup->hcp_id = $data->hcp_id;
$followup->adverse_event = $data->adverse_event;
$followup->severity = $data->severity;
$followup->follow_up_date = $data->follow_up_date;
$followup->risk_score = $data->risk_score;

if($followup->create()) {
    http_response_code(201);
    echo json_encode([
        "message" => "Follow-up created successfully",
        "followup_id" => $db->lastInsertId()
    ]);
} else {
    http_response_code(503);
    echo json_encode(["message" => "Failed to create follow-up"]);
}
?>