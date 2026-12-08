const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

/**
 * Centralized fetch wrapper with token injection and HTTP status checking.
 */
async function apiRequest(endpoint, { method = "GET", body, token } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error((data && data.message) || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function loginCustomer(credentials) {
  return apiRequest("/auth/login", { method: "POST", body: credentials });
}

export function registerCustomer(payload) {
  return apiRequest("/auth/register", { method: "POST", body: payload });
}

export function fetchHubs() {
  return apiRequest("/hubs");
}

export function toggleHubOperational(hubId, token) {
  return apiRequest(`/hubs/${hubId}`, { method: "PATCH", token });
}

export function bookParcel(payload, token) {
  return apiRequest("/parcels", { method: "POST", body: payload, token });
}

export function fetchMyParcels(token) {
  return apiRequest("/parcels/my", { method: "GET", token });
}

export function cancelParcelById(parcelId, token) {
  return apiRequest(`/parcels/${parcelId}/cancel`, { method: "PATCH", token });
}

export function updateParcelStatusById(parcelId, status, token) {
  return apiRequest(`/parcels/${parcelId}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });
}
