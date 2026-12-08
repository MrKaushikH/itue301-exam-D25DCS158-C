import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchHubs, toggleHubOperational, updateParcelStatusById } from "../services/api";

const NEXT_STATUS_OPTIONS = ["in-transit", "out-for-delivery", "delivered"];

export default function AgentPanel() {
  const { token } = useAuth();

  const [parcelId, setParcelId] = useState("");
  const [targetStatus, setTargetStatus] = useState("in-transit");
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");
  const [updatingParcel, setUpdatingParcel] = useState(false);

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubMessage, setHubMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const res = await fetchHubs();
        if (active) setHubs(res.data || []);
      } catch {
        // Ignore silent hub load failure here
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setStatusMessage("");
    setStatusError("");

    if (!parcelId.trim()) {
      setStatusError("Please enter a parcel Tracking ID or MongoDB ID.");
      return;
    }

    setUpdatingParcel(true);
    try {
      const res = await updateParcelStatusById(parcelId.trim(), targetStatus, token);
      setStatusMessage(
        `Parcel ${res.data.trackingId} status updated to '${res.data.status}'.`
      );
      setParcelId("");
    } catch (err) {
      setStatusError(err.message || "Failed to update parcel status.");
    } finally {
      setUpdatingParcel(false);
    }
  }

  async function handleToggleHub(hubId) {
    setHubMessage("");
    try {
      const res = await toggleHubOperational(hubId, token);
      setHubs((prev) => prev.map((h) => (h._id === hubId ? res.data : h)));
      setHubMessage(res.message);
    } catch (err) {
      setHubMessage(err.message || "Failed to update hub.");
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p>
          Advance parcel delivery stages along the courier pipeline and manage hub operational
          availability.
        </p>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Update Parcel Status</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
            Allowed sequence: booked → in-transit → out-for-delivery → delivered
          </p>

          {statusMessage && (
            <div className="alert alert-success" role="status">
              {statusMessage}
            </div>
          )}
          {statusError && (
            <div className="alert alert-error" role="alert">
              {statusError}
            </div>
          )}

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="agent-parcel-id">Parcel Tracking ID or ObjectId</label>
              <input
                id="agent-parcel-id"
                type="text"
                className="form-control"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="e.g. SP1733650000123"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="agent-target-status">Next Status</label>
              <select
                id="agent-target-status"
                className="form-control"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
              >
                {NEXT_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updatingParcel}>
              {updatingParcel ? "Updating..." : "Advance Status"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Hub Operational Status</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
            Toggling a hub invalidates the server <code>hubs:all</code> cache.
          </p>

          {hubMessage && (
            <div className="alert alert-info" role="status">
              {hubMessage}
            </div>
          )}

          {hubsLoading ? (
            <p>Loading hubs...</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.75rem",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                >
                  <div>
                    <strong>{hub.name}</strong>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      {hub.city} ({hub.pincode}) —{" "}
                      {hub.isOperational ? "Operational" : "Non-Operational"}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${hub.isOperational ? "btn-danger" : "btn-primary"}`}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {hub.isOperational ? "Disable" : "Enable"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
