const STATUS_COLOR_MAP = {
  booked: { background: "#dbeafe", color: "#1d4ed8" },
  "in-transit": { background: "#ffedd5", color: "#c2410c" },
  "out-for-delivery": { background: "#f3e8ff", color: "#7e22ce" },
  delivered: { background: "#dcfce7", color: "#15803d" },
  cancelled: { background: "#f1f5f9", color: "#475569" },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="tracking-id">{trackingId}</span>
        </div>
        <div className="badge-group">
          {serviceType === "express" && <span className="express-badge">EXPRESS</span>}
          <span className="status-badge" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div className="detail-item">
          <span>Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div className="detail-item">
          <span>Service</span>
          <strong style={{ textTransform: "capitalize" }}>{serviceType}</strong>
        </div>
        <div className="detail-item">
          <span>Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === "booked" && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
