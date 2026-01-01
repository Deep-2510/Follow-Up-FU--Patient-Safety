import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RiskBadge from '../components/RiskBadge';
import './CreateFollowUp.css';

const CreateFollowUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    case_id: `AE-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    patient_id: '',
    hcp_id: '',
    adverse_event: '',
    severity: 'moderate',
    patient_age: '',
    drug_class: '',
    follow_up_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  
  const [riskScore, setRiskScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateRisk = async () => {
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Calculate risk based on form data
    let score = 0;
    
    // Severity scoring
    const severityScores = {
      'mild': 10,
      'moderate': 40,
      'severe': 70,
      'life-threatening': 90
    };
    
    score += severityScores[formData.severity] || 20;
    
    // Patient age factor
    const age = parseInt(formData.patient_age) || 0;
    if (age < 18 || age > 65) score *= 1.3;
    
    // Drug class factor
    const drugFactors = {
      'chemotherapy': 2.0,
      'anticoagulant': 1.8,
      'biologic': 1.5,
      'opioid': 1.7,
      'other': 1.0
    };
    score *= drugFactors[formData.drug_class] || 1.0;
    
    // Adverse event text analysis
    const keywords = {
      'death': 50,
      'hospitalization': 40,
      'emergency': 30,
      'allergic': 25,
      'bleeding': 20,
      'pain': 15,
      'fever': 10
    };
    
    Object.entries(keywords).forEach(([keyword, value]) => {
      if (formData.adverse_event.toLowerCase().includes(keyword.toLowerCase())) {
        score += value;
      }
    });
    
    // Normalize score
    score = Math.min(100, Math.max(0, score));
    
    const riskLevel = score >= 80 ? 'Critical' : 
                     score >= 60 ? 'High' : 
                     score >= 40 ? 'Medium' : 'Low';
    
    setRiskScore({
      risk_score: Math.round(score),
      risk_level: riskLevel
    });
    
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!riskScore) {
      alert('Please calculate the risk score first');
      return;
    }
    
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Create follow-up record
    const newFollowUp = {
      id: Math.floor(Math.random() * 10000),
      ...formData,
      ...riskScore,
      created_at: new Date().toISOString()
    };
    
    console.log('New follow-up created:', newFollowUp);
    
    setLoading(false);
    setSuccess(true);
    
    // Show success message
    setTimeout(() => {
      setSuccess(false);
      navigate('/dashboard');
    }, 2000);
  };

  const handleDemoFill = () => {
    setFormData({
      case_id: `AE-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      patient_id: `P${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      hcp_id: `HCP${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      adverse_event: 'Patient experienced severe allergic reaction with difficulty breathing and swelling of the face after taking the medication. Required emergency room visit.',
      severity: 'severe',
      patient_age: '45',
      drug_class: 'biologic',
      follow_up_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  };

  return (
    <div className="create-followup">
      <div className="form-header">
        <h1>Create New Follow-up Case</h1>
        <p>Complete the form below to initiate a new safety follow-up</p>
      </div>

      <div className="form-container">
        {success && (
          <div className="success-message">
            ✅ Follow-up created successfully! Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-actions-top">
            <button 
              type="button" 
              className="btn-demo"
              onClick={handleDemoFill}
            >
              Fill Demo Data
            </button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Case ID *</label>
              <input
                type="text"
                name="case_id"
                value={formData.case_id}
                onChange={handleChange}
                required
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Patient ID *</label>
              <input
                type="text"
                name="patient_id"
                value={formData.patient_id}
                onChange={handleChange}
                required
                placeholder="e.g., P001"
              />
            </div>

            <div className="form-group">
              <label>Healthcare Provider ID *</label>
              <input
                type="text"
                name="hcp_id"
                value={formData.hcp_id}
                onChange={handleChange}
                required
                placeholder="e.g., HCP001"
              />
            </div>

            <div className="form-group">
              <label>Patient Age *</label>
              <input
                type="number"
                name="patient_age"
                value={formData.patient_age}
                onChange={handleChange}
                required
                min="0"
                max="120"
                placeholder="e.g., 45"
              />
            </div>

            <div className="form-group">
              <label>Drug Class *</label>
              <select
                name="drug_class"
                value={formData.drug_class}
                onChange={handleChange}
                required
              >
                <option value="">Select Drug Class</option>
                <option value="chemotherapy">Chemotherapy</option>
                <option value="anticoagulant">Anticoagulant</option>
                <option value="biologic">Biologic</option>
                <option value="opioid">Opioid</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Severity *</label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                required
              >
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
                <option value="life-threatening">Life-threatening</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Adverse Event Description *</label>
              <textarea
                name="adverse_event"
                value={formData.adverse_event}
                onChange={handleChange}
                rows="4"
                required
                placeholder="Describe the adverse event in detail..."
              />
            </div>

            <div className="form-group">
              <label>Follow-up Date *</label>
              <input
                type="date"
                name="follow_up_date"
                value={formData.follow_up_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Calculate Risk Score</label>
              <button 
                type="button" 
                className="btn-calculate"
                onClick={calculateRisk}
                disabled={loading || !formData.adverse_event}
              >
                {loading ? 'Calculating...' : 'Calculate Risk'}
              </button>
            </div>
          </div>

          {riskScore && (
            <div className="risk-score-display">
              <h3>AI Risk Assessment</h3>
              <div className="risk-details">
                <RiskBadge score={riskScore.risk_score} />
                <div className="risk-info">
                  <p>Risk Level: <strong>{riskScore.risk_level}</strong></p>
                  <p>Score: {riskScore.risk_score}/100</p>
                  <p className="risk-recommendation">
                    {riskScore.risk_level === 'Critical' ? '🚨 Immediate follow-up required' :
                     riskScore.risk_level === 'High' ? '⚠️ High priority follow-up needed' :
                     riskScore.risk_level === 'Medium' ? '📋 Standard follow-up process' :
                     '📄 Routine follow-up'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={!riskScore || loading}>
              {loading ? 'Creating...' : 'Create Follow-up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFollowUp;