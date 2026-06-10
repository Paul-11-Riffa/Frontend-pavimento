// ============================================================
// GPS Service — API Abstraction Layer for GPS Tracking
// ============================================================

import { API_BASE_URL } from '../utils/constants';

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const finalOptions = { ...options, headers, signal: controller.signal };

  try {
    return await fetch(url, finalOptions);
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Solicitud agotada.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

const gpsService = {
  async sendPosition(inmateId, lat, lng, accuracy = null) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/gps/position`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inmateId, lat, lng, accuracy }),
    });
    return handleResponse(res);
  },

  async getLatestPositions() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/gps/latest`);
    return handleResponse(res);
  },

  async getHistory(inmateId, limit = 100) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/gps/history/${inmateId}?limit=${limit}`);
    return handleResponse(res);
  },
};

export default gpsService;
