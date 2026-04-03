import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import FoodForm from '../components/FoodForm';
import RequestCard from '../components/RequestCard';
import '../styles/dashboard.css';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('listings');
  const [foods, setFoods] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editFood, setEditFood] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [foodsRes, requestsRes, statsRes] = await Promise.all([
        axios.get('/api/foods/all'),
        axios.get('/api/requests'),
        axios.get('/api/requests/stats')
      ]);
      setFoods(foodsRes.data);
      setRequests(requestsRes.data);
      setStats(statsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    await axios.delete(`/api/foods/${id}`);
    fetchAll();
  };

  const handleRespond = async (reqId, action) => {
    await axios.put(`/api/requests/${reqId}/respond`, { action });
    fetchAll();
  };

  const statusColor = (s) => ({ available: '#22c55e', requested: '#f59e0b', completed: '#6366f1' }[s] || '#94a3b8');

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dash-content">
        <div className="dash-header">
          <div>
            <h2>Welcome back, {user?.name} </h2>
            <p className="dash-sub">Manage your food donations</p>
          </div>
          <button className="add-btn" onClick={() => { setEditFood(null); setShowForm(true); }}>
            + Add Donation
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { label: 'Total Donations', val: stats.totalDonations || 0, icon: '🍱' },
            { label: 'Available', val: stats.available || 0, icon: '✅' },
            { label: 'Requested', val: stats.requested || 0, icon: '📩' },
            { label: 'Completed', val: stats.completed || 0, icon: '🏆' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <span className="stat-icon">{s.icon}</span>
              <div>
                <div className="stat-num">{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={tab === 'listings' ? 'active' : ''} onClick={() => setTab('listings')}>
            My Listings {foods.length > 0 && <span className="badge">{foods.length}</span>}
          </button>
          <button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}>
            Incoming Requests
            {requests.filter(r => r.status === 'pending').length > 0 && (
              <span className="badge red">{requests.filter(r => r.status === 'pending').length}</span>
            )}
          </button>
        </div>

        {loading ? <div className="loader">Loading...</div> : (
          <>
            {tab === 'listings' && (
              <div className="food-grid">
                {foods.length === 0 && (
                  <div className="empty-state">
                    <span>🍽️</span>
                    <p>No listings yet. Add your first donation!</p>
                  </div>
                )}
                {foods.map(food => (
                  <div key={food.id} className="food-card">
                    <div className="food-img-wrap">
                      {food.image
                        ? <img src={food.image} alt={food.name} />
                        : <div className="food-img-placeholder">🍱</div>}
                      <span className="status-badge" style={{ background: statusColor(food.status) }}>
                        {food.status}
                      </span>
                    </div>
                    <div className="food-info">
                      <h3>{food.name}</h3>
                      <p className="food-meta">📦 {food.quantity} {food.unit} &nbsp;|&nbsp; 🏷️ {food.category}</p>
                      <p className="food-meta">📍 {food.location}</p>
                      <p className="food-meta">⏰ Expires: {food.expiry}</p>
                      {food.description && <p className="food-desc">{food.description}</p>}
                    </div>
                    <div className="food-actions">
                      <button className="btn-edit" onClick={() => { setEditFood(food); setShowForm(true); }}>Edit</button>
                      <button className="btn-delete" onClick={() => handleDelete(food.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'requests' && (
              <div className="requests-list">
                {requests.length === 0 && (
                  <div className="empty-state"><span>📭</span><p>No requests yet.</p></div>
                )}
                {requests.map(r => (
                  <RequestCard key={r.id} request={r} role="donor" onRespond={handleRespond} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <FoodForm
          food={editFood}
          onClose={() => { setShowForm(false); setEditFood(null); }}
          onSave={() => { setShowForm(false); setEditFood(null); fetchAll(); }}
        />
      )}
    </div>
  );
}