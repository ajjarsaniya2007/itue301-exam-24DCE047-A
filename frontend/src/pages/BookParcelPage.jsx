import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createParcelBooking, fetchAllHubs } from '../services/api';

// Allows authenticated customers to book a parcel with live estimated pricing
export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Load operational hubs on mount for the origin hub dropdown
  useEffect(() => {
    let active = true;

    async function loadHubs() {
      try {
        const result = await fetchAllHubs();
        if (!active) return;
        const operationalHubs = (result.data || []).filter((hub) => hub.isOperational);
        setHubs(operationalHubs);
        if (operationalHubs.length > 0) {
          setOriginHubId(operationalHubs[0]._id);
        }
      } catch {
        if (active) {
          setHubsError('Unable to load dispatch hubs. Please refresh the page.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render: never stored in separate state
  const parsedWeight = Number(weightKg);
  const isWeightValid = !Number.isNaN(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const weightFee = isWeightValid ? 20 * parsedWeight : 0;
  const rawEstimate = isWeightValid
    ? (50 + weightFee) * (serviceType === 'express' ? 1.5 : 1)
    : 0;
  const estimate = isWeightValid ? Math.round(rawEstimate) : null;

  // Validates inputs and submits booking to POST /api/v1/parcels
  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setBookedTrackingId('');

    if (!originHubId) {
      setFormError('Please select an operational origin hub.');
      return;
    }

    if (!destinationCity.trim()) {
      setFormError('Destination city is required.');
      return;
    }

    if (!isWeightValid) {
      setFormError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createParcelBooking({
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: parsedWeight,
        serviceType,
      });
      setBookedTrackingId(result.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      const apiMsg = err.response?.data?.message || 'Booking failed. Please check your details.';
      setFormError(apiMsg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">New Shipment</span>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Dispatch from an active SwiftParcel hub with instant rupee quote calculation.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels
        </Link>
      </div>

      {hubsError && <div className="alert alert-error">{hubsError}</div>}
      {formError && <div className="alert alert-error">{formError}</div>}

      {bookedTrackingId && (
        <div className="alert alert-success">
          <div>
            <strong>Shipment Confirmed!</strong> Tracking ID:{' '}
            <code>{bookedTrackingId}</code>
          </div>
          <Link to="/my-parcels" className="btn btn-primary btn-sm">
            Track Shipment →
          </Link>
        </div>
      )}

      <div className="booking-grid">
        <div className="surface-card">
          {hubsLoading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <span>Loading operational hubs...</span>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              <h2 className="form-section-title">1. Origin &amp; Destination</h2>

              <div className="form-group">
                <label className="form-label" htmlFor="origin-hub">
                  Origin Dispatch Hub
                </label>
                <select
                  id="origin-hub"
                  className="form-select"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  required
                >
                  {hubs.length === 0 && <option value="">No operational hubs available</option>}
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="destination-city">
                  Destination City
                </label>
                <input
                  id="destination-city"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Pune, Bengaluru, Hyderabad"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  required
                />
              </div>

              <h2 className="form-section-title" style={{ marginTop: '8px' }}>
                2. Weight &amp; Delivery Tier
              </h2>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="weight-kg">
                    Weight (kg) — 0.1 to 30
                  </label>
                  <input
                    id="weight-kg"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="30"
                    className="form-input"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="service-type">
                    Service Type
                  </label>
                  <select
                    id="service-type"
                    className="form-select"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                  >
                    <option value="standard">Standard Delivery</option>
                    <option value="express">Express Delivery (1.5x Priority)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submitting || hubs.length === 0}
              >
                {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
              </button>
            </form>
          )}
        </div>

        <aside className="estimate-box">
          <div className="estimate-eyebrow">Instant Fare Summary</div>
          <div className="estimate-amount">
            Estimated charge: {estimate !== null ? `₹${estimate}` : '₹—'}
          </div>

          <div className="fare-breakdown">
            <div className="fare-row">
              <span>Base Handling Fee</span>
              <strong>₹50</strong>
            </div>
            <div className="fare-row">
              <span>Weight Charge (₹20 × {isWeightValid ? parsedWeight : '—'} kg)</span>
              <strong>{isWeightValid ? `₹${Math.round(weightFee)}` : '—'}</strong>
            </div>
            <div className="fare-row">
              <span>Priority Multiplier</span>
              <strong>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</strong>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>
            Final rupee fare is calculated and verified securely on the SwiftParcel server upon
            booking submission.
          </p>
        </aside>
      </div>
    </section>
  );
}
