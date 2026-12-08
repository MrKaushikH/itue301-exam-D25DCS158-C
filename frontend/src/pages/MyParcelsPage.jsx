import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchMyParcels, cancelParcelById } from "../services/api";
import ParcelCard from "../components/ParcelCard";

const STATUS_FILTERS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError("");
      try {
        const res = await fetchMyParcels(token);
        if (active) {
          setParcels(res.data || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError("Unable to load your parcels. Please try again.");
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

  async function handleCancel(trackingId) {
    setActionError("");
    try {
      const res = await cancelParcelById(trackingId, token);
      const updatedParcel = res.data;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel.trackingId === updatedParcel.trackingId ? updatedParcel : parcel
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setActionError(err.message || "Unable to cancel parcel.");
    }
  }

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <h1>My Parcels</h1>
        <p>Track your booked shipments, filter by status, or cancel pending bookings.</p>
      </div>

      <div className="filter-bar" role="group" aria-label="Filter parcels by status">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`filter-btn ${statusFilter === status ? "active" : ""}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="loading-box" role="status">
          Loading your parcels…
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-box">
          {parcels.length === 0
            ? "You have not booked any parcels yet."
            : `No parcels found with status '${statusFilter}'.`}
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
