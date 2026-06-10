// ============================================================
// Alert Service — API Abstraction Layer for Alerts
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
    const response = await fetch(url, finalOptions);
    return response;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Solicitud agotada.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

const alertService = {
  async getAlerts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.inmateId) params.append('inmateId', filters.inmateId);
    const qs = params.toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/alerts${qs ? `?${qs}` : ''}`);
    return handleResponse(res);
  },

  async acknowledgeAlert(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alerts/${id}/ack`, { method: 'PATCH' });
    return handleResponse(res);
  },

  async resolveAlert(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alerts/${id}/resolve`, { method: 'PATCH' });
    return handleResponse(res);
  },

  async getStats() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alerts/stats`);
    return handleResponse(res);
  },

  async checkHealth() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/health`);
    return handleResponse(res);
  },
};

export default alertService;
