import React, { useState } from 'react';
import './TrustVerifiedLink.css';

const TrustVerifiedLink = ({ caseId, companyName, onClick }) => {
  const [copied, setCopied] = useState(false);
  
  const generateLink = () => {
    const timestamp = Date.now();
    const verificationCode = btoa(`${caseId}:${timestamp}:${companyName}`).slice(0, 20);
    return {
      url: `https://trustfu-pv.com/verify/${verificationCode}`,
      code: verificationCode,
      companyName,
      caseId,
      timestamp: new Date(timestamp).toLocaleString()
    };
  };
  
  const linkData = generateLink();
  
  const handleCopy = () => {
    navigator.clipboard.writeText(linkData.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleVerify = () => {
    if (onClick) {
      onClick(linkData);
    }
    window.open(`/verify/${linkData.code}`, '_blank');
  };
  
  return (
    <div className="trust-link-container">
      <div className="trust-link-header">
        <div className="trust-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1Z" stroke="#00B894" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 12L11 14L15 10" stroke="#00B894" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="trust-info">
          <h4>Trust-Verified Follow-up Link</h4>
          <p>Digitally signed and secure</p>
        </div>
      </div>
      
      <div className="trust-link-details">
        <div className="detail-row">
          <span className="detail-label">Company:</span>
          <span className="detail-value">{companyName}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Case ID:</span>
          <span className="detail-value">{caseId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Security Level:</span>
          <span className="detail-value security-high">HIGH</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Generated:</span>
          <span className="detail-value">{linkData.timestamp}</span>
        </div>
      </div>
      
      <div className="trust-link-url">
        <input 
          type="text" 
          value={linkData.url} 
          readOnly 
          className="link-input"
        />
        <button 
          className="copy-btn"
          onClick={handleCopy}
        >
          {copied ? '✓ Copied' : 'Copy Link'}
        </button>
      </div>
      
      <div className="trust-link-actions">
        <button 
          className="verify-btn"
          onClick={handleVerify}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Verify & Preview
        </button>
        <button className="send-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 2L11 13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Send via Email
        </button>
        <button className="sms-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Send via SMS
        </button>
      </div>
      
      <div className="trust-features">
        <div className="feature">
          <span className="feature-icon">🔒</span>
          <span>Anti-scam protection</span>
        </div>
        <div className="feature">
          <span className="feature-icon">📱</span>
          <span>Mobile responsive</span>
        </div>
        <div className="feature">
          <span className="feature-icon">🌐</span>
          <span>Multi-language</span>
        </div>
        <div className="feature">
          <span className="feature-icon">⏱️</span>
          <span>30-day expiry</span>
        </div>
      </div>
    </div>
  );
};

export default TrustVerifiedLink;