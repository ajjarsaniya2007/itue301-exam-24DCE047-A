// Color map for status pill badges and progress indicators
const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', progress: '25%', bar: '#2563eb' },
  'in-transit': { backgroundColor: '#f3e8ff', color: '#7e22ce', progress: '55%', bar: '#9333ea' },
  'out-for-delivery': { backgroundColor: '#ffedd5', color: '#c2410c', progress: '80%', bar: '#ea580c' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', progress: '100%', bar: '#16a34a' },
  cancelled: { backgroundColor: '#e2e8f0', color: '#475569', progress: '0%', bar: '#94a3b8' },
};

// Purely presentational card displaying parcel details and optional cancel button
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusTheme = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <div className="tracking-code">{trackingId}</div>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span
          className="status-pill"
          style={{ backgroundColor: statusTheme.backgroundColor, color: statusTheme.color }}
        >
          <span className="status-dot" />
          {status}
        </span>
      </div>

      <div className="parcel-progress-track" aria-hidden="true">
        <div
          className="parcel-progress-fill"
          style={{ width: statusTheme.progress, backgroundColor: statusTheme.bar }}
        />
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}
