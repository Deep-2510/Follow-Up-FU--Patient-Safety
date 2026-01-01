<?php
include_once "../../config/database.php";
include_once "../../models/FollowUp.php";
include_once "../../config/cors.php";

$db = (new Database())->connect();
$followup = new FollowUp($db);

echo json_encode($followup->getAll());
