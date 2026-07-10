import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Calendar, Clock, Users, Plus, X, AlertCircle, Edit, Trash2, Power, Eye, Filter } from 'lucide-react';

const TIME_SLOTS = [
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
];

function AdminDashboard() {
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(true);
  const [loadingTables, setLoadingTables] = useState(true);

  // Filter State
  const [filterDate, setFilterDate] = useState('');

  // Table Add Form State
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState('');
  const [tableError, setTableError] = useState('');
  const [tableSuccess, setTableSuccess] = useState('');

  // Reservation Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRes, setEditingRes] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editTimeSlot, setEditTimeSlot] = useState('');
  const [editGuests, setEditGuests] = useState(1);
  const [editTableId, setEditTableId] = useState('');
  const [editStatus, setEditStatus] = useState('confirmed');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [editingSubmitting, setEditingSubmitting] = useState(false);

  // Fetch all reservations (with date filter option)
  const fetchAllReservations = async (dateQuery = '') => {
    setLoadingReservations(true);
    try {
      const endpoint = dateQuery ? `/reservations?date=${dateQuery}` : '/reservations';
      const res = await api.get(endpoint);
      if (res.success) {
        setReservations(res.data);
      }
    } catch (err) {
      console.error('Error fetching reservations:', err.message);
    } finally {
      setLoadingReservations(false);
    }
  };

  // Fetch all tables
  const fetchAllTables = async () => {
    setLoadingTables(true);
    try {
      const res = await api.get('/tables');
      if (res.success) {
        setTables(res.data);
      }
    } catch (err) {
      console.error('Error fetching tables:', err.message);
    } finally {
      setLoadingTables(false);
    }
  };

  useEffect(() => {
    fetchAllReservations();
    fetchAllTables();
  }, []);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    fetchAllReservations(filterDate);
  };

  const handleClearFilter = () => {
    setFilterDate('');
    fetchAllReservations('');
  };

  // Table add booking logic
  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNum || !newTableCap) {
      return setTableError('Please specify table number and capacity');
    }
    setTableError('');
    setTableSuccess('');

    try {
      const res = await api.post('/tables', {
        number: parseInt(newTableNum, 10),
        capacity: parseInt(newTableCap, 10),
      });

      if (res.success) {
        setTableSuccess(`Table ${res.data.number} created successfully.`);
        setNewTableNum('');
        setNewTableCap('');
        fetchAllTables();
      }
    } catch (err) {
      setTableError(err.message || 'Error occurred while creating table');
    }
  };

  const handleToggleTable = async (id, currentStatus) => {
    try {
      const res = await api.put(`/tables/${id}`, { isActive: !currentStatus });
      if (res.success) {
        fetchAllTables();
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle table state');
    }
  };

  const handleDeleteTable = async (id, number) => {
    if (!window.confirm(`Are you sure you want to remove Table ${number}?`)) return;
    try {
      const res = await api.delete(`/tables/${id}`);
      if (res.success) {
        fetchAllTables();
      }
    } catch (err) {
      alert(err.message || 'Failed to remove table');
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      const res = await api.put(`/reservations/${id}/cancel`);
      if (res.success) {
        fetchAllReservations(filterDate);
      }
    } catch (err) {
      alert(err.message || 'Failed to cancel reservation');
    }
  };

  // Editing logic modal configuration
  const handleOpenEditModal = (res) => {
    setEditingRes(res);
    setEditDate(res.date);
    setEditTimeSlot(res.timeSlot);
    setEditGuests(res.guests);
    setEditTableId(res.table?._id || '');
    setEditStatus(res.status);
    setEditError('');
    setEditSuccess('');
    setShowEditModal(true);
  };

  const handleUpdateReservation = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');
    setEditingSubmitting(true);

    try {
      const res = await api.put(`/reservations/${editingRes._id}`, {
        date: editDate,
        timeSlot: editTimeSlot,
        guests: parseInt(editGuests, 10),
        tableId: editTableId,
        status: editStatus,
      });

      if (res.success) {
        setEditSuccess('Reservation modified successfully.');
        setTimeout(() => {
          setShowEditModal(false);
          fetchAllReservations(filterDate);
        }, 1200);
      }
    } catch (err) {
      setEditError(err.message || 'Capacity check failed or duplicate booking conflict.');
    } finally {
      setEditingSubmitting(false);
    }
  };

  return (
    <main className="main-content">
      <div className="page-title-area">
        <div>
          <h2>Administration Center</h2>
          <p className="page-subtitle">Restaurant seating control and reservation logs</p>
        </div>
      </div>

      <div className="dashboard-grid admin-layout">
        {/* Left Hand Area: Manage Bookings */}
        <div>
          <div className="card">
            <h3 style={{ marginBottom: '1.25rem', color: 'white' }}>Filter & Search</h3>
            <form onSubmit={handleApplyFilter} className="filters-bar">
              <div className="form-group" style={{ flex: 1 }}>
                <label>Filter By Date</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="form-input"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                <Filter size={16} /> Filter
              </button>
              {filterDate && (
                <button type="button" className="btn btn-secondary" onClick={handleClearFilter}>
                  Reset
                </button>
              )}
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', color: 'white' }}>Seating Logs</h3>
            {loadingReservations ? (
              <div className="loading-box">
                <div className="spinner"></div>
                <p>Downloading reservation details...</p>
              </div>
            ) : reservations.length === 0 ? (
              <div className="empty-state">
                <p>No reservations found for the chosen filters.</p>
              </div>
            ) : (
              <div className="reservation-list">
                {reservations.map((res) => (
                  <div className="reservation-item" key={res._id}>
                    <div className="reservation-info">
                      <span className="reservation-title">
                        Table {res.table?.number || 'Unassigned'} 
                        <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginLeft: '1rem', fontFamily: 'var(--font-body)' }}>
                          👤 {res.user?.name} ({res.user?.email})
                        </span>
                      </span>
                      <div className="reservation-details">
                        <div className="detail-item">
                          <Calendar size={15} />
                          <span>{res.date}</span>
                        </div>
                        <div className="detail-item">
                          <Clock size={15} />
                          <span>{res.timeSlot}</span>
                        </div>
                        <div className="detail-item">
                          <Users size={15} />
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
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => handleOpenEditModal(res)}
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                          title="Modify reservation"
                        >
                          <Edit size={14} />
                        </button>
                        {res.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelReservation(res._id)}
                            className="btn btn-danger"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            title="Cancel Reservation"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Hand Area: Table layouts and management */}
        <div>
          <div className="card">
            <h3 style={{ marginBottom: '1.25rem', color: 'white' }}>Add Custom Table</h3>
            {tableError && <div className="alert alert-error">{tableError}</div>}
            {tableSuccess && <div className="alert alert-success">{tableSuccess}</div>}
            <form onSubmit={handleAddTable}>
              <div className="form-group">
                <label>Table Number</label>
                <input
                  type="number"
                  placeholder="e.g. 7"
                  value={newTableNum}
                  onChange={(e) => setNewTableNum(e.target.value)}
                  className="form-input"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Seating Capacity</label>
                <input
                  type="number"
                  placeholder="e.g. 4"
                  value={newTableCap}
                  onChange={(e) => setNewTableCap(e.target.value)}
                  className="form-input"
                  min="1"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <Plus size={18} /> Add Seating Node
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem', color: 'white' }}>Restaurant Grid Plan</h3>
            {loadingTables ? (
              <div className="loading-box">
                <div className="spinner"></div>
              </div>
            ) : tables.length === 0 ? (
              <div className="empty-state">
                <p>No tables configured.</p>
              </div>
            ) : (
              <div className="tables-grid">
                {tables.map((tbl) => (
                  <div className={`table-node ${tbl.isActive ? 'active-table' : 'inactive-table'}`} key={tbl._id}>
                    <span className={`table-badge ${tbl.isActive ? 'online' : 'offline'}`}></span>
                    <h4>Table {tbl.number}</h4>
                    <p>{tbl.capacity} Seats</p>
                    <div className="admin-table-actions">
                      <button
                        onClick={() => handleToggleTable(tbl._id, tbl.isActive)}
                        className="admin-table-btn"
                        title={tbl.isActive ? 'Deactivate Seating' : 'Activate Seating'}
                      >
                        <Power size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteTable(tbl._id, tbl.number)}
                        className="admin-table-btn btn-delete"
                        title="Delete Seating"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editing Reservation Dialog Modal */}
      {showEditModal && editingRes && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Reschedule Reservation</h3>
              <button className="btn btn-secondary btn-text" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateReservation}>
              <div className="modal-body">
                {editError && (
                  <div className="alert alert-error">
                    <AlertCircle size={18} /> {editError}
                  </div>
                )}
                {editSuccess && (
                  <div className="alert alert-success">
                    {editSuccess}
                  </div>
                )}

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Time Slot</label>
                  <select
                    value={editTimeSlot}
                    onChange={(e) => setEditTimeSlot(e.target.value)}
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
                  <label>Guests</label>
                  <input
                    type="number"
                    value={editGuests}
                    onChange={(e) => setEditGuests(e.target.value)}
                    className="form-input"
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Assign Table</label>
                  <select
                    value={editTableId}
                    onChange={(e) => setEditTableId(e.target.value)}
                    className="form-select"
                  >
                    {tables.map((t) => (
                      <option key={t._id} value={t._id}>
                        Table {t.number} ({t.capacity} seats) {t.isActive ? '' : '(Inactive)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="form-select"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                  disabled={editingSubmitting}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={editingSubmitting}
                >
                  {editingSubmitting ? 'Modifying...' : 'Apply Rescheduling'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminDashboard;
