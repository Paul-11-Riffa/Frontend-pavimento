// ============================================================
// Zone Service — API Abstraction Layer for Restricted Zones
// ============================================================

import { API_BASE_URL } from '../utils/constants';

async function handleResponse(response) {
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Error ${response.status}`);
    error.status = response.status;
    error.data = data;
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
    const response = await fetch(url, finalOptions);
    return response;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Solicitud agotada.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

const zoneService = {
  async getZones() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones`);
    return handleResponse(res);
  },

  async getZone(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones/${id}`);
    return handleResponse(res);
  },

  async createZone(feature) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feature),
    });
    return handleResponse(res);
  },

  async updateZone(id, updates) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(res);
  },

  async deleteZone(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  async validateZone(geometry) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/zones/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ geometry }),
    });
    return handleResponse(res);
  },
};

export default zoneService;
