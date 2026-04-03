import '../styles/requestcard.css';

const STATUS_STYLES = {
  pending:  { bg: '#fef3c7', color: '#92400e', icon: '⏳' },
  accepted: { bg: '#d1fae5', color: '#065f46', icon: '✅' },
  rejected: { bg: '#fee2e2', color: '#991b1b', icon: '❌' },
};

export default function RequestCard({ request, role, onRespond }) {
  const st = STATUS_STYLES[request.status] || {};
  const food = request.food;

  return (
    <div className="req-card">
      <div className="req-top">
        <div className="req-food-info">
          {food?.image
            ? <img src={food.image} alt={food?.name} className="req-food-img" />
            : <div className="req-food-img-placeholder">🍱</div>}
          <div>
            <h3>{food?.name || 'Unknown Food'}</h3>
            <p className="req-meta">📦 {food?.quantity} {food?.unit}</p>
            <p className="req-meta">📍 {food?.location}</p>
          </div>
        </div>
        <span className="req-status" style={{ background: st.bg, color: st.color }}>
          {st.icon} {request.status}
        </span>
      </div>

      <div className="req-details">
        {role === 'donor' && (
          <p className="req-meta">👤 <strong>Receiver:</strong> {request.receiverName}
            {request.receiverPhone && <> &nbsp;|&nbsp; 📞 {request.receiverPhone}</>}
          </p>
        )}
        {request.message && (
          <p className="req-message">💬 "{request.message}"</p>
        )}
        <p className="req-time">🕐 Requested: {new Date(request.createdAt).toLocaleString()}</p>
        {request.respondedAt && (
          <p className="req-time">🔔 Responded: {new Date(request.respondedAt).toLocaleString()}</p>
        )}
      </div>

      {role === 'donor' && request.status === 'pending' && (
        <div className="req-actions">
          <button className="btn-accept" onClick={() => onRespond(request.id, 'accept')}>
            ✅ Accept
          </button>
          <button className="btn-reject" onClick={() => onRespond(request.id, 'reject')}>
            ❌ Reject
          </button>
        </div>
      )}
    </div>
  );
}