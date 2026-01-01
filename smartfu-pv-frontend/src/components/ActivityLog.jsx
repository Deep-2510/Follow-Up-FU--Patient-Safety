import React from 'react';
import './ActivityLog.css';

const ActivityLog = ({ logs }) => {
  return (
    <div className="activity-card">
      <div className="activity-header">
        <h3>📜 Recent Activity</h3>
        <span className="activity-count">{logs ? logs.length : 0} events</span>
      </div>
      
      <div className="log-list">
        {logs && logs.length > 0 ? (
          logs.slice().reverse().slice(0, 5).map((log, index) => (
            <div key={index} className="log-item">
              <div className="log-date-badge">
                <span className="day">{new Date(log.date).getDate()}</span>
                <span className="month">{new Date(log.date).toLocaleDateString('en-US', { month: 'short' })}</span>
              </div>
              <div className="log-content">
                <strong>{log.action}</strong>
                <p>{log.details}</p>
                <span className="log-time">
                  {new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p>No recent activity recorded.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;