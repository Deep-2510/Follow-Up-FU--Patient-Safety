<?php
include_once "config/cors.php";

echo json_encode([
    "status" => "SmartFU-PV Backend Running",
    "version" => "1.0"
]);
