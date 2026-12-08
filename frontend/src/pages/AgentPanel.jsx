import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAllHubs, toggleHubStatus, updateParcelStatus } from '../services/api';

const STATUS_FLOW = ['in-transit', 'out-for-delivery', 'delivered'];

// Lazy-loaded operations console for courier agents only
export default function AgentPanel() {
  const { role } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');

  useEffect(() => {
    if (role !== 'agent') return;

    let active = true;
    async function loadHubs() {
      try {
        const result = await fetchAllHubs();
        if (active) {
          setHubs(result.data || []);
        }
      } catch {
        if (active) {
          setErrorMsg('Failed to load hubs list.');
        }
      } finally {
        if (active) {
          setLoadingHubs(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, [role]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  // Toggles a hub's operational state and invalidates server cache
  async function handleToggleHub(hubId) {
    setFeedback('');
    setErrorMsg('');
    try {
      const result = await toggleHubStatus(hubId);
      const updated = result.data;
      setHubs((prev) => prev.map((hub) => (hub._id === updated._id ? updated : hub)));
      setFeedback(
        `${updated.name} is now ${updated.isOperational ? 'Operational' : 'Offline'}.`
      );
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to toggle hub status.');
    }
  }

  // Advances a parcel status forward one step along the delivery workflow
  async function handleAdvanceStatus(event) {
    event.preventDefault();
    setFeedback('');
    setErrorMsg('');

    if (!parcelId.trim()) {
      setErrorMsg('Please enter a Parcel ID.');
      return;
    }

    try {
      const result = await updateParcelStatus(parcelId.trim(), nextStatus);
      setFeedback(
        `Parcel ${result.data.trackingId} updated to '${result.data.status}'.`
      );
      setParcelId('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to update parcel status.');
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Operations Console</span>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Control regional dispatch hub availability and advance parcel delivery stages.
          </p>
        </div>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <div className="agent-grid">
        <div className="surface-card">
          <h2 className="form-section-title" style={{ marginBottom: '16px' }}>
            Hub Operational Controls
          </h2>
          {loadingHubs ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <span>Loading hubs...</span>
            </div>
          ) : (
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-row">
                  <div>
                    <div style={{ fontWeight: 700 }}>{hub.name}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {hub.city} • Pincode {hub.pincode}
                    </div>
                    <div
                      className="hub-status-row"
                      style={{ color: hub.isOperational ? '#15803d' : '#b91c1c' }}
                    >
                      <span className={hub.isOperational ? 'hub-dot-on' : 'hub-dot-off'} />
                      {hub.isOperational ? 'Operational' : 'Offline / Paused'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${hub.isOperational ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {hub.isOperational ? 'Pause Hub' : 'Activate Hub'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card">
          <h2 className="form-section-title" style={{ marginBottom: '14px' }}>
            Advance Parcel Status
          </h2>
          <div className="flow-steps">
            <span>booked</span>
            <span>→</span>
            <span>in-transit</span>
            <span>→</span>
            <span>out-for-delivery</span>
            <span>→</span>
            <span>delivered</span>
          </div>

          <form className="form-stack" onSubmit={handleAdvanceStatus}>
            <div className="form-group">
              <label className="form-label" htmlFor="agent-parcel-id">
                Parcel ObjectId
              </label>
              <input
                id="agent-parcel-id"
                type="text"
                className="form-input"
                placeholder="Paste 24-character Parcel _id"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="agent-next-status">
                Next Status
              </label>
              <select
                id="agent-next-status"
                className="form-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {STATUS_FLOW.map((step) => (
                  <option key={step} value={step}>
                    {step}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              Update Parcel Status
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
