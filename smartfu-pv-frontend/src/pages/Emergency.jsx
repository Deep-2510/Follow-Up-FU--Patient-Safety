import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Emergency.css';

const Emergency = () => {
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [emergencyTriggered, setEmergencyTriggered] = useState(false);
  const [emergencyReason, setEmergencyReason] = useState('');
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load user's emergency contacts
    loadEmergencyContacts();
    // Get current location
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        searchNearbyHospitals(position.coords.latitude, position.coords.longitude);
        setLoading(false);
      },
      (err) => {
        setError('Unable to retrieve your location. Please enable location services.');
        setLoading(false);
        console.error('Geolocation error:', err);
        // Use mock location for demo
        setLocation({
          lat: 43.25653,
          lng: -79.87442
        });
        searchNearbyHospitals(43.25653, -79.87442);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // USE MOCK DATA INSTEAD OF API CALL
  const searchNearbyHospitals = async (lat, lng) => {
    try {
      // Mock hospital data for immediate testing
      const mockHospitals = [
        {
          name: 'Hamilton General Hospital',
          address: '237 Barton St E, Hamilton, ON L8L 2X2, Canada',
          lat: 43.2591,
          lon: -79.8504,
          distance: 2.1,
          phone: '+1 905-527-4322',
          type: 'hospital'
        },
        {
          name: 'St. Joseph\'s Healthcare Hamilton',
          address: '50 Charlton Ave E, Hamilton, ON L8N 4A6, Canada',
          lat: 43.2507,
          lon: -79.8653,
          distance: 1.5,
          phone: '+1 905-522-4941',
          type: 'hospital'
        },
        {
          name: 'Juravinski Hospital',
          address: '711 Concession St, Hamilton, ON L8V 1C3, Canada',
          lat: 43.2439,
          lon: -79.8467,
          distance: 3.2,
          phone: '+1 905-389-4411',
          type: 'hospital'
        },
        {
          name: 'McMaster University Medical Centre',
          address: '1200 Main St W, Hamilton, ON L8N 3Z5, Canada',
          lat: 43.2632,
          lon: -79.9192,
          distance: 4.5,
          phone: '+1 905-521-2100',
          type: 'hospital'
        },
        {
          name: 'West Lincoln Memorial Hospital',
          address: '169 Main St E, Grimsby, ON L3M 1P3, Canada',
          lat: 43.1946,
          lon: -79.5577,
          distance: 25.3,
          phone: '+1 905-945-2253',
          type: 'hospital'
        }
      ];
      
      // Sort by distance
      const sortedHospitals = [...mockHospitals].sort((a, b) => a.distance - b.distance);
      setHospitals(sortedHospitals.slice(0, 5));
      
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      // Even if API fails, use mock data
      searchNearbyHospitals(lat, lng);
    }
  };

  const loadEmergencyContacts = async () => {
    try {
      // Mock contacts for testing
      const mockContacts = [
        {
          id: 1,
          contact_name: 'John Doe',
          contact_phone: '+1234567890',
          contact_email: 'john@example.com',
          relationship: 'Spouse',
          is_primary: true
        },
        {
          id: 2,
          contact_name: 'Jane Smith',
          contact_phone: '+0987654321',
          contact_email: 'jane@example.com',
          relationship: 'Sibling',
          is_primary: false
        }
      ];
      setContacts(mockContacts);
    } catch (error) {
      console.error('Error loading contacts:', error);
    }
  };

  const triggerEmergency = async () => {
    if (!emergencyReason.trim()) {
      setError('Please provide a reason for the emergency');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{"id": 1}');
      
      // MOCK API RESPONSE - Replace with real API call when backend is ready
      const mockResponse = {
        success: true,
        message: "Emergency alert triggered successfully",
        emergency_id: Date.now(),
        alerts_sent_to: contacts.map(c => c.contact_name),
        hospitals_found: hospitals.length
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (mockResponse.success) {
        setEmergencyTriggered(true);
        
        // Show success alert
        alert(`🚨 Emergency alert sent successfully!\n\nAlerts sent to: ${mockResponse.alerts_sent_to.join(', ')}\n\nFound ${mockResponse.hospitals_found} nearby hospitals.`);
      } else {
        setError(mockResponse.message || 'Failed to trigger emergency');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      console.error('Emergency trigger error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openNavigation = (hospital) => {
    if (!location) return;
    
    const destination = `${hospital.lat},${hospital.lon}`;
    const origin = `${location.lat},${location.lng}`;
    
    // Open Google Maps with directions
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const openLocationInMaps = () => {
    if (!location) return;
    
    const url = `https://maps.google.com/?q=${location.lat},${location.lng}`;
    window.open(url, '_blank');
  };

  return (
    <div className="emergency-container">
      <div className="emergency-header">
        <h1>🚨 CareShield Emergency Assist</h1>
        <p className="subtitle">Immediate emergency support when you need it most</p>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️</span> {error}
        </div>
      )}

      {emergencyTriggered ? (
        <div className="emergency-success">
          <div className="success-icon">✅</div>
          <h2>Emergency Alert Sent Successfully!</h2>
          <p>Your emergency contacts have been notified and help is on the way.</p>
          <div className="success-actions">
            <button className="btn-cancel-emergency" onClick={() => setEmergencyTriggered(false)}>
              Cancel Emergency
            </button>
            <button className="btn-call-help" onClick={() => window.open('tel:112', '_blank')}>
              📞 Call Emergency Services
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="emergency-card">
            <div className="card-header critical">
              <h2>⚠️ Trigger Emergency Alert</h2>
              <p>This will notify your emergency contacts immediately</p>
            </div>
            
            <div className="card-body">
              <div className="form-group">
                <label>Emergency Reason *</label>
                <textarea
                  value={emergencyReason}
                  onChange={(e) => setEmergencyReason(e.target.value)}
                  placeholder="Describe the emergency situation..."
                  rows="3"
                  className="emergency-reason-input"
                />
                <small>Be specific so your contacts understand the urgency</small>
              </div>

              <div className="location-info">
                <h3>📍 Your Current Location</h3>
                {loading ? (
                  <p>Detecting location...</p>
                ) : location ? (
                  <div className="location-details">
                    <p>Latitude: {location.lat.toFixed(6)}</p>
                    <p>Longitude: {location.lng.toFixed(6)}</p>
                    <button className="btn-view-map" onClick={openLocationInMaps}>
                      View on Google Maps
                    </button>
                  </div>
                ) : (
                  <p>Location not available. Please enable location services.</p>
                )}
              </div>

              <div className="emergency-contacts">
                <h3>👥 Emergency Contacts</h3>
                <div className="contacts-list">
                  {contacts.map(contact => (
                    <div key={contact.id} className="contact-item">
                      <div className="contact-info">
                        <strong>{contact.contact_name}</strong>
                        <span className="relationship">({contact.relationship})</span>
                        {contact.is_primary && <span className="primary-badge">Primary</span>}
                      </div>
                      <div className="contact-details">
                        <span>📱 {contact.contact_phone}</span>
                        {contact.contact_email && <span>✉️ {contact.contact_email}</span>}
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn-manage-contacts" onClick={() => navigate('/emergency-contacts')}>
                  Manage Emergency Contacts
                </button>
              </div>

              <div className="emergency-actions">
                <button 
                  className="btn-trigger-emergency"
                  onClick={triggerEmergency}
                  disabled={loading || !emergencyReason.trim()}
                >
                  {loading ? 'Triggering Emergency...' : '🚨 TRIGGER EMERGENCY ALERT'}
                </button>
                <p className="disclaimer">
                  <strong>Note:</strong> This will immediately send alerts to all your emergency contacts with your location and emergency details.
                </p>
              </div>
            </div>
          </div>

          <div className="hospitals-card">
            <div className="card-header">
              <h2>🏥 Nearby Hospitals (CareMap)</h2>
              <p>Hospitals near your current location</p>
            </div>
            
            <div className="card-body">
              {loading ? (
                <div className="loading-hospitals">
                  <div className="spinner"></div>
                  <p>Searching for nearby hospitals...</p>
                </div>
              ) : hospitals.length > 0 ? (
                <div className="hospitals-list">
                  {hospitals.map((hospital, index) => (
                    <div key={index} className="hospital-item">
                      <div className="hospital-header">
                        <h3>{hospital.name}</h3>
                        <span className="distance">{hospital.distance} km away</span>
                      </div>
                      <p className="hospital-address">{hospital.address}</p>
                      <div className="hospital-actions">
                        <button 
                          className="btn-navigate"
                          onClick={() => openNavigation(hospital)}
                        >
                          🗺️ Get Directions
                        </button>
                        <button 
                          className="btn-call"
                          onClick={() => window.open(`tel:${hospital.phone || '112'}`, '_blank')}
                        >
                          📞 Call Hospital
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-hospitals">
                  <p>No hospitals found nearby. Try searching with a larger radius.</p>
                  <button className="btn-retry" onClick={getCurrentLocation}>
                    🔄 Retry Search
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="emergency-guide">
            <h3>🆘 Emergency Guide</h3>
            <div className="guide-steps">
              <div className="step">
                <div className="step-number">1</div>
                <div className="step-content">
                  <h4>Stay Calm</h4>
                  <p>Take a deep breath and assess the situation calmly.</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <div className="step-content">
                  <h4>Ensure Safety</h4>
                  <p>Move to a safe location if possible.</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <div className="step-content">
                  <h4>Call Emergency Services</h4>
                  <p>Dial local emergency number (112/911) if immediate medical help is needed.</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">4</div>
                <div className="step-content">
                  <h4>Use This System</h4>
                  <p>Trigger emergency alert to notify your contacts and find nearby hospitals.</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Emergency;