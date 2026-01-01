<?php
include_once "../../config/database.php";
include_once "../../utils/response.php";
include_once "../../config/cors.php";

$db = (new Database())->connect();
$data = json_decode(file_get_contents("php://input"), true);

$query = "INSERT INTO followup_responses (followup_id, response_data)
          VALUES (:fid, :data)";
$stmt = $db->prepare($query);
$stmt->bindParam(":fid", $data['followup_id']);
$stmt->bindParam(":data", json_encode($data['responses']));
$stmt->execute();

$db->prepare(
    "UPDATE followups SET status='COMPLETED', completed_at=NOW()
     WHERE id=:fid"
)->execute([":fid" => $data['followup_id']]);

sendResponse("success", "Follow-up submitted");
