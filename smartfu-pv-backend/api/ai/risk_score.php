<?php
include_once '../../config/database.php';
include_once '../../models/FollowUp.php';

require '../../vendor/autoload.php';

class RiskScoreCalculator {
    
    public function calculateRisk($adverse_event, $severity, $patient_age, $drug_class) {
        // Base risk score from severity
        $risk_score = $this->getSeverityScore($severity);
        
        // Add NLP analysis score
        $risk_score += $this->analyzeText($adverse_event);
        
        // Adjust for patient age
        $risk_score *= $this->getAgeFactor($patient_age);
        
        // Adjust for drug class
        $risk_score *= $this->getDrugClassFactor($drug_class);
        
        // Normalize to 0-100
        return min(100, max(0, $risk_score));
    }
    
    private function getSeverityScore($severity) {
        $scores = [
            'mild' => 10,
            'moderate' => 40,
            'severe' => 70,
            'life-threatening' => 90
        ];
        return $scores[$severity] ?? 20;
    }
    
    private function analyzeText($text) {
        // Simple keyword analysis (replace with actual ML model)
        $keywords = [
            'death' => 50,
            'hospitalization' => 40,
            'emergency' => 30,
            'allergic' => 25,
            'bleeding' => 20
        ];
        
        $score = 0;
        foreach($keywords as $word => $value) {
            if(stripos($text, $word) !== false) {
                $score += $value;
            }
        }
        return $score;
    }
    
    private function getAgeFactor($age) {
        if($age < 18 || $age > 65) return 1.3;
        return 1.0;
    }
    
    private function getDrugClassFactor($drug_class) {
        $factors = [
            'chemotherapy' => 2.0,
            'anticoagulant' => 1.8,
            'biologic' => 1.5,
            'opioid' => 1.7,
            'default' => 1.0
        ];
        return $factors[$drug_class] ?? $factors['default'];
    }
}

// API endpoint
if($_SERVER['REQUEST_METHOD'] == 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    $calculator = new RiskScoreCalculator();
    $risk_score = $calculator->calculateRisk(
        $data->adverse_event,
        $data->severity,
        $data->patient_age,
        $data->drug_class
    );
    
    echo json_encode([
        "success" => true,
        "risk_score" => round($risk_score),
        "risk_level" => $this->getRiskLevel($risk_score)
    ]);
}

function getRiskLevel($score) {
    if($score >= 80) return "Critical";
    if($score >= 60) return "High";
    if($score >= 40) return "Medium";
    return "Low";
}
?>