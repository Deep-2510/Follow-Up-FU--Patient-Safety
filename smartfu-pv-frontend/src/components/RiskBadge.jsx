import React from 'react';
import './RiskBadge.css';

const RiskBadge = ({ score = 0 }) => {
  const getRiskLevel = (score) => {
    if (score >= 80) return { level: 'Critical', color: '#FF4560', emoji: '⚠️' };
    if (score >= 60) return { level: 'High', color: '#FFA726', emoji: '🔴' };
    if (score >= 40) return { level: 'Medium', color: '#00B894', emoji: '🟡' };
    return { level: 'Low', color: '#3498DB', emoji: '🟢' };
  };

  const risk = getRiskLevel(score);

  return (
    <div className="risk-badge" style={{ 
      backgroundColor: `${risk.color}20`, 
      borderColor: risk.color,
      color: risk.color 
    }}>
      <span className="risk-emoji">{risk.emoji}</span>
      <span className="risk-level">{risk.level}</span>
      <span className="risk-score">({score})</span>
    </div>
  );
};

export default RiskBadge;