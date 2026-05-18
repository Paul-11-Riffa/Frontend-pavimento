// ============================================================
// Report Service — API Abstraction Layer
// ============================================================

import { API_BASE_URL } from '../utils/constants';

/**
 * Generic response handler. Parses JSON and throws structured errors.
 */
async function handleResponse(response) {
  // DELETE 204 returns no content
  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const errorMessage =
      data?.error?.message || `Error ${response.status}: ${response.statusText}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Fetch with timeout wrapper.
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('La solicitud tardó demasiado. Verifica tu conexión.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

// ============================================================
// API Methods
// ============================================================

const reportService = {
  /**
   * GET /health — Check service and database status.
   */
  async checkHealth() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/health`);
    return handleResponse(res);
  },

  /**
   * GET /reports — Fetch reports as GeoJSON FeatureCollection.
   * @param {Object} params - Optional filters
   * @param {string} params.bbox - "minLon,minLat,maxLon,maxLat"
   * @param {string} params.status - Filter by status
   * @param {string} params.damageLevel - Filter by damage level
   */
  async getReports({ bbox, status, damageLevel } = {}) {
    const params = new URLSearchParams();
    if (bbox) params.append('bbox', bbox);
    if (status) params.append('status', status);
    if (damageLevel) params.append('damageLevel', damageLevel);

    const queryString = params.toString();
    const url = `${API_BASE_URL}/reports${queryString ? `?${queryString}` : ''}`;

    const res = await fetchWithTimeout(url);
    return handleResponse(res);
  },

  /**
   * GET /reports/:id — Fetch a single report Feature.
   * @param {string} id - Report UUID
   */
  async getReport(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/reports/${id}`);
    return handleResponse(res);
  },

  /**
   * POST /reports — Create a new report.
   * @param {Object} feature - GeoJSON Feature with geometry and properties
   * @returns {{ data: Object, created: boolean, merged: boolean }}
   */
  async createReport(feature) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feature),
    });

    const data = await res.json();

    if (!res.ok) {
      const errorMessage =
        data?.error?.message || `Error ${res.status}: ${res.statusText}`;
      const error = new Error(errorMessage);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return {
      data,
      created: res.status === 201,
      merged: res.status === 200 && data?._meta?.merged === true,
    };
  },

  /**
   * PATCH /reports/:id — Partially update a report.
   * @param {string} id - Report UUID
   * @param {Object} updates - Fields to update (status, damageLevel, description)
   */
  async updateReport(id, updates) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return handleResponse(res);
  },

  /**
   * POST /reports/:id/confirm — Increment confirmation counter.
   * @param {string} id - Report UUID
   */
  async confirmReport(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/reports/${id}/confirm`, {
      method: 'POST',
    });
    return handleResponse(res);
  },

  /**
   * DELETE /reports/:id — Permanently delete a report.
   * @param {string} id - Report UUID
   */
  async deleteReport(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/reports/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },
};

export default reportService;
