// ============================================================
// Inmate Service — API Abstraction Layer for Inmates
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
    return await fetch(url, finalOptions);
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Solicitud agotada.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

const inmateService = {
  async getInmates(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.zoneId) params.append('zoneId', filters.zoneId);
    const qs = params.toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/inmates${qs ? `?${qs}` : ''}`);
    return handleResponse(res);
  },

  async getInmate(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/inmates/${id}`);
    return handleResponse(res);
  },

  async createInmate(data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/inmates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async updateInmate(id, updates) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/inmates/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(res);
  },

  async deleteInmate(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/inmates/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },
};

export default inmateService;
