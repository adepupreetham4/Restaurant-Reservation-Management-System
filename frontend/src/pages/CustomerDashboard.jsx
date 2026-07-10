import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../App';
import { Calendar, Clock, Users, Plus, X, AlertCircle, CheckCircle2, Ticket } from 'lucide-react';

const TIME_SLOTS = [
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
];

function CustomerDashboard() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [guests, setGuests] = useState(2);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch customer's own bookings
  const fetchMyReservations = async () => {
    try {
      const res = await api.get('/reservations');
      if (res.success) {
        setReservations(res.data);
      }
    } catch (err) {
      console.error('Error fetching reservations:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReservations();
    
    // Set default date to today's date
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    setDate(formattedDate);
  }, []);

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!date || !timeSlot || !guests) {
      return setSubmitError('Please complete all form fields.');
    }
    setSubmitError('');
    setSubmitSuccess('');
    setSubmitting(true);

    try {
      const res = await api.post('/reservations', {
        date,
        timeSlot,
        guests: parseInt(guests, 10),
      });

      if (res.success) {
        setSubmitSuccess(`Succesfully reserved Table ${res.data.table.number}!`);
        setShowModal(false);
        // Reset config
        setGuests(2);
        fetchMyReservations();
      }
    } catch (err) {
      setSubmitError(err.message || 'The selected slot/capacity is fully booked.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      const res = await api.put(`/reservations/${id}/cancel`);
      if (res.success) {
        fetchMyReservations();
      }
    } catch (err) {
      alert(err.message || 'Failed to cancel reservation');
    }
  };

  return (
    <main className="main-content">
      <div className="page-title-area">
        <div>
          <h2>Your Gilded Fork Reservations</h2>
          <p className="page-subtitle">Manage your dining schedule and reserve tables</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setSubmitSuccess(''); setSubmitError(''); setShowModal(true); }}>
          <Plus size={18} /> Reserve a Table
        </button>
      </div>

      {submitSuccess && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} /> {submitSuccess}
        </div>
      )}

      {loading ? (
        <div className="loading-box">
          <div className="spinner"></div>
          <p>Retrieving your bookings...</p>
        </div>
      ) : reservations.length === 0 ? (
        <div className="empty-state">
          <Ticket size={48} style={{ color: 'var(--color-primary)', marginBottom: '1rem', opacity: 0.7 }} />
          <h3>No Reservations Found</h3>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-text-muted)' }}>
            You haven't booked any tables yet. Let's reserve one for you!
          </p>
          <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setShowModal(true)}>
            Book Table
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="reservation-list">
            {reservations.map((res) => (
              <div className="reservation-item" key={res._id}>
                <div className="reservation-info">
                  <span className="reservation-title">Table {res.table?.number || 'N/A'}</span>
                  <div className="reservation-details">
                    <div className="detail-item">
                      <Calendar size={16} style={{ color: 'var(--color-primary)' }} />
                      <span>{res.date}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={16} style={{ color: 'var(--color-primary)' }} />
                      <span>{res.timeSlot}</span>
                    </div>
                    <div className="detail-item">
                      <Users size={16} style={{ color: 'var(--color-primary)' }} />
                      <span>{res.guests} Guests</span>
                    </div>
                    <div className="detail-item" style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.03)', padding: '2px 8px', borderRadius: '4px' }}>
                      <span>Capacity: {res.table?.capacity || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="reservation-actions">
                  <span className={`status-indicator ${res.status}`}>
                    {res.status}
                  </span>
                  {res.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(res._id)}
                      className="btn btn-danger"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reservation Wizard Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Table Booking Wizard</h3>
              <button className="btn btn-secondary btn-text" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateBooking}>
              <div className="modal-body">
                {submitError && (
                  <div className="alert alert-error">
                    <AlertCircle size={18} /> {submitError}
                  </div>
                )}

                <div className="form-group">
                  <label>Select Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="form-input"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Time Slot</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="form-select"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Number of Guests</label>
                  <input
                    type="number"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="form-input"
                    min="1"
                    max="15"
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Confirming...' : 'Book Seating'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default CustomerDashboard;
