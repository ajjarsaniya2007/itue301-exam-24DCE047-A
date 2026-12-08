import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelParcelById, fetchCustomerParcels } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

// Displays the logged-in customer's parcels with client-side filtering and cancellation
export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionMessage, setActionMessage] = useState('');

  // Fetches customer parcels on mount and handles 401 expiry cleanly
  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchCustomerParcels(token);
        if (active) {
          setParcels(result.data || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Cancels a booked parcel by mapping trackingId back to its MongoDB _id
  async function handleCancelParcel(trackingId) {
    const targetParcel = parcels.find((item) => item.trackingId === trackingId);
    if (!targetParcel) return;

    setActionMessage('');
    setError('');
    try {
      const result = await cancelParcelById(targetParcel._id);
      const updatedParcel = result.data;
      setParcels((prev) =>
        prev.map((item) => (item._id === updatedParcel._id ? updatedParcel : item))
      );
      setActionMessage(`Parcel ${trackingId} has been cancelled.`);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to cancel this parcel.');
    }
  }

  // Client-side status filtering and summary counts derived at render time
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpend = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (p.charge || 0), 0);

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Customer Dashboard</span>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Monitor live delivery milestones or cancel shipments that are still in booked status.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      {!loading && !error && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Shipments</div>
            <div className="stat-value">{parcels.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active In Network</div>
            <div className="stat-value">{activeCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Delivered</div>
            <div className="stat-value">{deliveredCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Spend</div>
            <div className="stat-value">₹{totalSpend}</div>
          </div>
        </div>
      )}

      <div className="toolbar-card">
        <div className="toolbar-meta">
          Showing {filteredParcels.length} of {parcels.length} parcels
        </div>
        <div className="toolbar-actions">
          <label className="form-label" htmlFor="status-filter" style={{ margin: 0 }}>
            Status Filter
          </label>
          <select
            id="status-filter"
            className="form-select"
            style={{ width: '200px', padding: '8px 12px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-wrap">
          <div className="spinner" />
          <span>Loading your parcels...</span>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 16px 0', fontWeight: 700, fontSize: '1.05rem' }}>
            No parcels yet
          </p>
          <Link to="/book" className="btn btn-primary">
            Book Your First Parcel
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
