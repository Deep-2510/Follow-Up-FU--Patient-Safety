import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Emergency.css';

const EmergencyContacts = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    relationship: '',
    is_primary: false
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    setLoading(true);
    try {
      // Mock data - replace with API call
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
        },
        {
          id: 3,
          contact_name: 'Emergency Services',
          contact_phone: '112',
          contact_email: '',
          relationship: 'Emergency',
          is_primary: false
        }
      ];
      setContacts(mockContacts);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.contact_name || !formData.contact_phone) {
      alert('Name and phone number are required');
      return;
    }

    setLoading(true);
    
    try {
      if (editingContact) {
        // Update contact
        const updatedContacts = contacts.map(contact =>
          contact.id === editingContact.id ? { ...contact, ...formData } : contact
        );
        setContacts(updatedContacts);
      } else {
        // Add new contact
        const newContact = {
          id: Date.now(),
          ...formData
        };
        setContacts([...contacts, newContact]);
      }
      
      // Reset form
      setFormData({
        contact_name: '',
        contact_phone: '',
        contact_email: '',
        relationship: '',
        is_primary: false
      });
      setEditingContact(null);
      
      alert('Contact saved successfully!');
    } catch (error) {
      console.error('Error saving contact:', error);
      alert('Failed to save contact');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      contact_name: contact.contact_name,
      contact_phone: contact.contact_phone,
      contact_email: contact.contact_email || '',
      relationship: contact.relationship,
      is_primary: contact.is_primary
    });
  };

  const handleDelete = (contactId) => {
    if (window.confirm('Are you sure you want to delete this emergency contact?')) {
      const updatedContacts = contacts.filter(contact => contact.id !== contactId);
      setContacts(updatedContacts);
    }
  };

  const handleSetPrimary = (contactId) => {
    const updatedContacts = contacts.map(contact => ({
      ...contact,
      is_primary: contact.id === contactId
    }));
    setContacts(updatedContacts);
  };

  return (
    <div className="emergency-contacts-container">
      <div className="header">
        <h1>👥 Emergency Contacts Management</h1>
        <p className="subtitle">Manage who gets notified during emergencies</p>
        <button className="btn-back" onClick={() => navigate('/emergency')}>
          ← Back to Emergency
        </button>
      </div>

      <div className="contacts-grid">
        <div className="add-contact-card">
          <h2>{editingContact ? 'Edit Contact' : 'Add New Emergency Contact'}</h2>
          
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label>Contact Name *</label>
              <input
                type="text"
                name="contact_name"
                value={formData.contact_name}
                onChange={handleInputChange}
                placeholder="Full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleInputChange}
                placeholder="+1234567890"
                required
              />
              <small>Include country code</small>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleInputChange}
                placeholder="email@example.com"
              />
            </div>

            <div className="form-group">
              <label>Relationship</label>
              <select
                name="relationship"
                value={formData.relationship}
                onChange={handleInputChange}
              >
                <option value="">Select relationship</option>
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Child">Child</option>
                <option value="Sibling">Sibling</option>
                <option value="Friend">Friend</option>
                <option value="Colleague">Colleague</option>
                <option value="Doctor">Doctor</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="is_primary"
                  checked={formData.is_primary}
                  onChange={handleInputChange}
                />
                <span>Set as primary contact</span>
              </label>
              <small>Primary contact will be contacted first</small>
            </div>

            <div className="form-actions">
              {editingContact && (
                <button 
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setEditingContact(null);
                    setFormData({
                      contact_name: '',
                      contact_phone: '',
                      contact_email: '',
                      relationship: '',
                      is_primary: false
                    });
                  }}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="btn-save" disabled={loading}>
                {loading ? 'Saving...' : editingContact ? 'Update Contact' : 'Add Contact'}
              </button>
            </div>
          </form>

          <div className="contact-guidelines">
            <h3>📋 Guidelines for Emergency Contacts</h3>
            <ul>
              <li>Add at least 2 emergency contacts</li>
              <li>Include someone who lives nearby</li>
              <li>Ensure phone numbers are current</li>
              <li>Set a primary contact for immediate response</li>
              <li>Test the system regularly</li>
            </ul>
          </div>
        </div>

        <div className="contacts-list-card">
          <h2>Your Emergency Contacts ({contacts.length})</h2>
          
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading contacts...</p>
            </div>
          ) : contacts.length === 0 ? (
            <div className="no-contacts">
              <p>No emergency contacts added yet.</p>
              <p>Add contacts to ensure someone is notified during emergencies.</p>
            </div>
          ) : (
            <div className="contacts-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Relationship</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map(contact => (
                    <tr key={contact.id}>
                      <td>
                        <div className="contact-name">
                          <strong>{contact.contact_name}</strong>
                          {contact.contact_email && <small>{contact.contact_email}</small>}
                        </div>
                      </td>
                      <td>{contact.contact_phone}</td>
                      <td>{contact.relationship}</td>
                      <td>
                        {contact.is_primary ? (
                          <span className="status-badge primary">Primary</span>
                        ) : (
                          <span className="status-badge secondary">Secondary</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {!contact.is_primary && (
                            <button 
                              className="btn-set-primary"
                              onClick={() => handleSetPrimary(contact.id)}
                            >
                              Set Primary
                            </button>
                          )}
                          <button 
                            className="btn-edit"
                            onClick={() => handleEdit(contact)}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn-delete"
                            onClick={() => handleDelete(contact.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="privacy-note">
            <h3>🔒 Privacy & Security</h3>
            <p>Your emergency contacts will only be notified when you explicitly trigger an emergency alert. Location data is shared only during active emergencies.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContacts;