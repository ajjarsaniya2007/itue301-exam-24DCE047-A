import axios from 'axios';

// Base Axios client configured with VITE_API_URL from environment variables
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attaches the stored JWT token to outgoing requests when available
apiClient.interceptors.request.use((config) => {
  const savedToken = localStorage.getItem('swiftparcel_token');
  if (savedToken) {
    config.headers.Authorization = `Bearer ${savedToken}`;
  }
  return config;
});

// Sends registration details to create a new customer account
export async function registerCustomer(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

// Authenticates user credentials and returns JWT token and user profile
export async function loginAccount(payload) {
  const response = await apiClient.post('/auth/login', payload);
  return response.data;
}

// Retrieves all courier hubs from the backend
export async function fetchAllHubs() {
  const response = await apiClient.get('/hubs');
  return response.data;
}

// Toggles the operational status of a hub (agent role only)
export async function toggleHubStatus(hubId) {
  const response = await apiClient.patch(`/hubs/${hubId}`);
  return response.data;
}

// Creates a new parcel booking for the authenticated customer
export async function createParcelBooking(payload) {
  const response = await apiClient.post('/parcels', payload);
  return response.data;
}

// Retrieves all parcels belonging to the authenticated customer
export async function fetchCustomerParcels(token) {
  const response = await apiClient.get('/parcels/my', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

// Cancels a booked parcel owned by the authenticated customer
export async function cancelParcelById(parcelId) {
  const response = await apiClient.patch(`/parcels/${parcelId}/cancel`);
  return response.data;
}

// Advances a parcel's delivery status to the next stage (agent role only)
export async function updateParcelStatus(parcelId, nextStatus) {
  const response = await apiClient.patch(`/parcels/${parcelId}/status`, {
    status: nextStatus,
  });
  return response.data;
}

export default apiClient;
