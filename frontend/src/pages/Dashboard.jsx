import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  // If user is a client, state for booking
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');

  // Fetch providers if user is a client
  useEffect(() => {
    if (user.role === 'client') {
      const fetchProviders = async () => {
        try {
          const { data } = await api.get('/auth/providers');
          setProviders(data);
        } catch (error) {
          console.error('Failed to fetch providers', error);
        }
      };
      fetchProviders();
    }
  }, [user.role]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!selectedProvider || !date) {
        setMessage('Please select a provider and a date.');
        return;
    }
    try {
        const appointmentData = {
            providerId: selectedProvider,
            serviceName: 'Consultation', // Or add a service dropdown
            date: date,
        };
        await api.post('/appointments', appointmentData);
        setMessage('Appointment booked successfully!');
        setSelectedProvider('');
        setDate('');
    } catch (error) {
        setMessage(error.response?.data?.message || 'Failed to book appointment');
    }
  };

  const renderClientDashboard = () => (
    <div className="dashboard-content">
      <h3>Book an Appointment</h3>
      {message && <div className={message.includes('success') ? 'success-message' : 'error-message'}>{message}</div>}
      <form onSubmit={handleBooking} className="booking-form">
        <div className="form-group">
          <label htmlFor="provider">Select Provider</label>
          <select
            id="provider"
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            required
          >
            <option value="">-- Select a provider --</option>
            {providers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="date">Select Date and Time</label>
          <input
            type="datetime-local"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn">Book Now</button>
      </form>
    </div>
  );

  const renderProviderDashboard = () => (
    <div className="dashboard-content">
      <h3>Provider Dashboard</h3>
      <p>Welcome, {user.name}. View your scheduled appointments.</p>
      {/* Provider dashboard content, e.g., view upcoming appointments, goes here */}
      {/* We'll show the list on the 'MyAppointments' page */}
    </div>
  );

  return (
    <div className="dashboard-container">
      <h2>Welcome to your Dashboard</h2>
      {user.role === 'client' ? renderClientDashboard() : renderProviderDashboard()}
    </div>
  );
};

export default Dashboard;