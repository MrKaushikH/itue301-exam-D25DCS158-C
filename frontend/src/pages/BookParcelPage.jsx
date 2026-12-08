import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchHubs, bookParcel } from "../services/api";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const res = await fetchHubs();
        if (!active) return;
        const operationalHubs = (res.data || []).filter((h) => h.isOperational);
        setHubs(operationalHubs);
        if (operationalHubs.length > 0) {
          setOriginHubId(operationalHubs[0]._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load operational hubs.");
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

  // Derived directly during render (no separate estimate state)
  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    weightKg !== "" && !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === "express" ? 1.5 : 1))
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBookedParcel(null);

    if (!originHubId) {
      setError("Please select an operational origin hub.");
      return;
    }

    if (!destinationCity.trim()) {
      setError("Please enter a destination city.");
      return;
    }

    if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError("Weight must be between 0.1 and 30 kg.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
        token
      );
      setBookedParcel(res.data);
      setDestinationCity("");
      setWeightKg("1");
      setServiceType("standard");
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Failed to book parcel.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p>Select an operational origin hub, enter shipment details, and confirm your booking.</p>
      </div>

      <div className="card" style={{ maxWidth: "600px" }}>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {bookedParcel && (
          <div className="alert alert-success" role="status">
            <strong>Booking Confirmed!</strong> Tracking ID:{" "}
            <span className="tracking-id">{bookedParcel.trackingId}</span> — Total Charge: ₹
            {bookedParcel.charge}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub (Operational Only)</label>
            <select
              id="originHubId"
              className="form-control"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No operational hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              className="form-control"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg, 0.1 – 30)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                className="form-control"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                className="form-control"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (1x)</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            <div>
              <div className="estimate-label">Live Estimated Charge</div>
              <small style={{ color: "var(--text-muted)" }}>
                Formula: (50 + 20 × {parsedWeight > 0 ? parsedWeight : 0}) ×{" "}
                {serviceType === "express" ? "1.5" : "1"}
              </small>
            </div>
            <div className="estimate-value">₹{estimatedCharge}</div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || hubsLoading || hubs.length === 0}
          >
            {submitting ? "Booking Parcel..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}
