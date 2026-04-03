import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import RequestCard from '../components/RequestCard';
import '../styles/dashboard.css';

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('browse');
  const [foods, setFoods] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(null);
  const [msgMap, setMsgMap] = useState({});

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [foodsRes, reqRes, statsRes] = await Promise.all([
        axios.get('/api/foods'),
        axios.get('/api/requests'),
        axios.get('/api/requests/stats')
      ]);
      setFoods(foodsRes.data);
      setMyRequests(reqRes.data);
      setStats(statsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const requestFood = async (foodId) => {
    try {
      setRequesting(foodId);
      await axios.post('/api/requests', { foodId, message: msgMap[foodId] || '' });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to request');
    } finally {
      setRequesting(null);
    }
  };

  const alreadyRequested = (foodId) => myRequests.some(r => r.foodId === foodId && r.status !== 'rejected');

  const categoryColors = {
    'Cooked Food': '#f97316', 'Fruits': '#22c55e', 'Vegetables': '#84cc16',
    'Bakery': '#a78bfa', 'Dairy': '#38bdf8', 'Other': '#94a3b8'
  };

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dash-content">
        <div className="dash-header">
          <div>
            <h2>Hello, {user?.name} 🙏</h2>
            <p className="dash-sub">Find available food near you</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { label: 'Available Foods', val: stats.availableFoods || 0, icon: '🍽️' },
            { label: 'My Requests', val: stats.totalRequests || 0, icon: '📋' },
            { label: 'Accepted', val: stats.accepted || 0, icon: '✅' },
            { label: 'Pending', val: stats.pending || 0, icon: '⏳' },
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
          <button className={tab === 'browse' ? 'active' : ''} onClick={() => setTab('browse')}>
            Browse Food {foods.length > 0 && <span className="badge">{foods.length}</span>}
          </button>
          <button className={tab === 'myrequests' ? 'active' : ''} onClick={() => setTab('myrequests')}>
            My Requests {myRequests.length > 0 && <span className="badge">{myRequests.length}</span>}
          </button>
        </div>

        {loading ? <div className="loader">Loading...</div> : (
          <>
            {tab === 'browse' && (
              <div className="food-grid">
                {foods.length === 0 && (
                  <div className="empty-state"><span>🍽️</span><p>No food available right now. Check back soon!</p></div>
                )}
                {foods.map(food => (
                  <div key={food.id} className="food-card">
                    <div className="food-img-wrap">
                      {food.image
                        ? <img src={food.image} alt={food.name} />
                        : <div className="food-img-placeholder">🍱</div>}
                      <span className="cat-badge" style={{ background: categoryColors[food.category] || '#94a3b8' }}>
                        {food.category}
                      </span>
                    </div>
                    <div className="food-info">
                      <h3>{food.name}</h3>
                      <p className="food-meta">📦 {food.quantity} {food.unit}</p>
                      <p className="food-meta">📍 {food.location}</p>
                      <p className="food-meta">⏰ Expires: {food.expiry}</p>
                      <p className="food-meta donor-name">👤 By: {food.donorName}</p>
                      {food.description && <p className="food-desc">{food.description}</p>}
                    </div>
                    {!alreadyRequested(food.id) ? (
                      <div className="request-section">
                        <input
                          placeholder="Optional message to donor..."
                          value={msgMap[food.id] || ''}
                          onChange={e => setMsgMap(m => ({ ...m, [food.id]: e.target.value }))}
                          className="msg-input"
                        />
                        <button
                          className="req-btn"
                          disabled={requesting === food.id}
                          onClick={() => requestFood(food.id)}
                        >
                          {requesting === food.id ? 'Requesting...' : '🙏 Request This Food'}
                        </button>
                      </div>
                    ) : (
                      <div className="already-req">✅ Requested</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === 'myrequests' && (
              <div className="requests-list">
                {myRequests.length === 0 && (
                  <div className="empty-state"><span>📭</span><p>No requests yet. Browse food and make a request!</p></div>
                )}
                {myRequests.map(r => (
                  <RequestCard key={r.id} request={r} role="receiver" />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}