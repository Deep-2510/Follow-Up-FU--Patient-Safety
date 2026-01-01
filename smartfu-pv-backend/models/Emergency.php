<?php
class Emergency {
    private $conn;
    private $table_contacts = 'emergency_contacts';
    private $table_logs = 'emergency_logs';
    private $table_hospitals = 'emergency_hospital_searches';
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    public function createEmergencyLog($user_id, $latitude, $longitude, $reason) {
        $query = "INSERT INTO " . $this->table_logs . " 
                  SET user_id = :user_id, 
                      latitude = :latitude,
                      longitude = :longitude,
                      reason = :reason,
                      status = 'active'";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":user_id", $user_id);
        $stmt->bindParam(":latitude", $latitude);
        $stmt->bindParam(":longitude", $longitude);
        $stmt->bindParam(":reason", $reason);
        
        if($stmt->execute()) {
            return $this->conn->lastInsertId();
        }
        return false;
    }
    
    public function getEmergencyContacts($user_id) {
        $query = "SELECT * FROM " . $this->table_contacts . " 
                  WHERE user_id = :user_id 
                  ORDER BY is_primary DESC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":user_id", $user_id);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function sendEmergencyAlert($emergency_id, $phone, $email, $contact_name, $lat, $lng, $reason) {
        // Prepare alert message
        $message = "🚨 EMERGENCY ALERT: Your family member needs help!\n\n";
        $message .= "Reason: " . $reason . "\n";
        
        if($lat && $lng) {
            $map_url = "https://maps.google.com/?q=" . $lat . "," . $lng;
            $message .= "Location: " . $map_url . "\n";
            $message .= "Google Maps: " . $map_url . "\n";
        }
        
        $message .= "\nPlease take immediate action.\n";
        $message .= "Emergency ID: " . $emergency_id;
        
        // Send SMS (mock implementation - integrate with Twilio/other service)
        $sms_sent = $this->sendSMS($phone, $message);
        
        // Send Email
        $email_sent = $this->sendEmail($email, $contact_name, $message);
        
        return $sms_sent || $email_sent;
    }
    
    public function searchNearbyHospitals($latitude, $longitude, $radius_km = 10) {
        // Use OpenStreetMap Nominatim API (free)
        $url = "https://nominatim.openstreetmap.org/search";
        $params = [
            'q' => 'hospital',
            'format' => 'json',
            'lat' => $latitude,
            'lon' => $longitude,
            'radius' => $radius_km * 1000, // Convert to meters
            'limit' => 10,
            'addressdetails' => 1,
            'namedetails' => 1
        ];
        
        $url .= '?' . http_build_query($params);
        
        // Set user agent as required by Nominatim
        $context = stream_context_create([
            'http' => [
                'header' => "User-Agent: SmartFU-PV-Emergency-System/1.0\r\n"
            ]
        ]);
        
        $response = file_get_contents($url, false, $context);
        $results = json_decode($response, true);
        
        $hospitals = [];
        foreach($results as $result) {
            if(stripos($result['display_name'], 'hospital') !== false || 
               stripos($result['type'], 'hospital') !== false) {
                
                // Calculate distance
                $distance = $this->calculateDistance(
                    $latitude,
                    $longitude,
                    $result['lat'],
                    $result['lon']
                );
                
                $hospitals[] = [
                    'name' => $result['display_name'],
                    'address' => $result['display_name'],
                    'lat' => $result['lat'],
                    'lon' => $result['lon'],
                    'distance' => round($distance, 2),
                    'osm_id' => $result['osm_id'],
                    'type' => $result['type']
                ];
            }
        }
        
        // Sort by distance
        usort($hospitals, function($a, $b) {
            return $a['distance'] <=> $b['distance'];
        });
        
        return array_slice($hospitals, 0, 5); // Return top 5
    }
    
    private function calculateDistance($lat1, $lon1, $lat2, $lon2) {
        $earth_radius = 6371; // Earth's radius in km
        
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        
        $a = sin($dLat/2) * sin($dLat/2) + 
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * 
             sin($dLon/2) * sin($dLon/2);
        
        $c = 2 * atan2(sqrt($a), sqrt(1-$a));
        
        return $earth_radius * $c;
    }
    
    private function sendSMS($phone, $message) {
        // Mock implementation - integrate with Twilio, Fast2SMS, etc.
        // Example with Twilio:
        /*
        $account_sid = 'YOUR_TWILIO_SID';
        $auth_token = 'YOUR_TWILIO_TOKEN';
        $twilio_number = 'YOUR_TWILIO_NUMBER';
        
        $client = new Twilio\Rest\Client($account_sid, $auth_token);
        
        try {
            $client->messages->create(
                $phone,
                [
                    'from' => $twilio_number,
                    'body' => $message
                ]
            );
            return true;
        } catch (Exception $e) {
            error_log("SMS send failed: " . $e->getMessage());
            return false;
        }
        */
        
        // For demo, just log
        error_log("SMS to {$phone}: {$message}");
        return true;
    }
    
    private function sendEmail($email, $name, $message) {
        if(!$email) return false;
        
        // Mock implementation - use PHPMailer in production
        $subject = "🚨 Emergency Alert - Immediate Action Required";
        $headers = "From: emergency@smartfu-pv.com\r\n";
        $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
        
        $full_message = "Dear " . $name . ",\n\n";
        $full_message .= $message . "\n\n";
        $full_message .= "This is an automated emergency alert from SmartFU PV System.\n";
        $full_message .= "If this is a mistake, please contact support immediately.\n";
        
        return mail($email, $subject, $full_message, $headers);
    }
    
    public function saveHospitalSearch($emergency_id, $name, $address, $lat, $lon, $distance, $phone, $website) {
        $query = "INSERT INTO " . $this->table_hospitals . " 
                  SET emergency_log_id = :emergency_id,
                      hospital_name = :name,
                      hospital_address = :address,
                      latitude = :lat,
                      longitude = :lon,
                      distance_km = :distance,
                      contact_phone = :phone,
                      website = :website";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":emergency_id", $emergency_id);
        $stmt->bindParam(":name", $name);
        $stmt->bindParam(":address", $address);
        $stmt->bindParam(":lat", $lat);
        $stmt->bindParam(":lon", $lon);
        $stmt->bindParam(":distance", $distance);
        $stmt->bindParam(":phone", $phone);
        $stmt->bindParam(":website", $website);
        
        return $stmt->execute();
    }
}
?>