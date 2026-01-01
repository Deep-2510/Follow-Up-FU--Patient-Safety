<?php
include_once "../../config/database.php";
include_once "../../models/User.php";
include_once "../../utils/response.php";

// Read raw input
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

// ✅ VALIDATION
if (!$data || !isset($data['email']) || !isset($data['password'])) {
    sendResponse("error", "Invalid request data");
}

$db = (new Database())->connect();
$user = new User($db);

$result = $user->login($data['email']);

if ($result && password_verify($data['password'], $result['password'])) {
    sendResponse("success", "Login successful", [
        "user_id" => $result['id'],
        "role" => $result['role']
    ]);
}

sendResponse("error", "Invalid credentials");
