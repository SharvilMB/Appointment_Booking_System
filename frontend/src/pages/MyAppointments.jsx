import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './MyAppointments.css';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        // Determine which API endpoint to call based on user role
        const url = user.role === 'provider' ? '/appointments/provider' : '/appointments/my';
        const { data } = await api.get(url);
        setAppointments(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch appointments');
      }
      setLoading(false);
    };

    fetchAppointments();
  }, [user.role]);

  const handleStatusUpdate = async (id, status) => {
    try {
        const { data } = await api.put(`/appointments/${id}/status`, { status });
        // Update the appointment in the list
        setAppointments(appointments.map(appt => appt._id === id ? data : appt));
    } catch (err) {
        setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return <div>Loading appointments...</div>;
  }

  return (
    <div className="appointments-container">
      <h2>My Appointments</h2>
      {error && <div className="error-message">{error}</div>}
      {appointments.length === 0 ? (
        <p>You have no appointments.</p>
      ) : (
        <ul className="appointments-list">
          {appointments.map((appt) => (
            <li key={appt._id} className={`appointment-item status-${appt.status}`}>
              <div className="appt-details">
                {user.role === 'provider' ? (
                  <p><strong>Client:</strong> {appt.client.name} ({appt.client.email})</p>
                ) : (
                  <p><strong>Provider:</strong> {appt.provider.name} ({appt.provider.email})</p>
                )}
                <p><strong>Date:</strong> {new Date(appt.date).toLocaleString()}</p>
                <p><strong>Service:</strong> {appt.serviceName}</p>
                <p><strong>Status:</strong> <span className="status-badge">{appt.status}</span></p>
              </div>
              <div className="appt-actions">
                {user.role === 'provider' && appt.status === 'pending' && (
                    <button onClick={() => handleStatusUpdate(appt._id, 'confirmed')} className="btn-confirm">
                        Confirm
                    </button>
                )}
                {appt.status !== 'cancelled' && (
                    <button onClick={() => handleStatusUpdate(appt._id, 'cancelled')} className="btn-cancel">
                        Cancel
                    </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyAppointments;