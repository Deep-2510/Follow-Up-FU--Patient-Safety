<?php
class FollowUp {
    private $conn;
    private $table = "followups";

    public $id;
    public $case_id;
    public $patient_id;
    public $hcp_id;
    public $adverse_event;
    public $severity;
    public $follow_up_date;
    public $status;
    public $risk_score;
    public $created_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  SET case_id=:case_id, patient_id=:patient_id, hcp_id=:hcp_id, 
                      adverse_event=:adverse_event, severity=:severity, 
                      follow_up_date=:follow_up_date, status='pending', 
                      risk_score=:risk_score";
        
        $stmt = $this->conn->prepare($query);
        
        $stmt->bindParam(":case_id", $this->case_id);
        $stmt->bindParam(":patient_id", $this->patient_id);
        $stmt->bindParam(":hcp_id", $this->hcp_id);
        $stmt->bindParam(":adverse_event", $this->adverse_event);
        $stmt->bindParam(":severity", $this->severity);
        $stmt->bindParam(":follow_up_date", $this->follow_up_date);
        $stmt->bindParam(":risk_score", $this->risk_score);

        if($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function getByStatus($status) {
        $query = "SELECT * FROM " . $this->table . " WHERE status = :status ORDER BY risk_score DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":status", $status);
        $stmt->execute();
        return $stmt;
    }
}
?>