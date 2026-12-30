import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_BASE = 'http://10.237.43.130:3500/api';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

const getToken = async () => AsyncStorage.getItem('accessToken');

export const setTokens = async (accessToken, refreshToken) => {
  await AsyncStorage.multiSet([
    ['accessToken', accessToken],
    ['refreshToken', refreshToken],
  ]);
};

export const clearTokens = async () => {
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
};

async function request(endpoint, options = {}) {
  const token = await getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  let data = {};
  try {
    const text = await response.text();
    if (text) data = JSON.parse(text);
  } catch {}

  if (!response.ok) {
    throw new ApiError(data.message || 'Something went wrong', response.status);
  }

  return data;
}

async function multipartRequest(endpoint, formData) {
  const token = await getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  let data = {};
  try {
    const text = await response.text();
    if (text) data = JSON.parse(text);
  } catch {}

  if (!response.ok) {
    throw new ApiError(data.message || 'Something went wrong', response.status);
  }

  return data;
}

export const authAPI = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  refresh: (refreshToken) =>
    request('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
};

export const dashboardAPI = {
  getStats: () => request('/dashboard/stats'),
};

export const parentsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/parents${qs ? '?' + qs : ''}`);
  },
  getById: (id) => request(`/parents/${id}`),
  create: (formData) => multipartRequest('/parents', formData),
  update: (id, formData) => {
    // Use fetch directly for PUT multipart
    return multipartRequest(`/parents/${id}`, formData);
  },
  delete: (id) => request(`/parents/${id}`, { method: 'DELETE' }),
};

export const studentsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/students${qs ? '?' + qs : ''}`);
  },
  getById: (id) => request(`/students/${id}`),
  create: (formData) => multipartRequest('/students', formData),
};

export const guardiansAPI = {
  create: (data) => request('/guardians', { method: 'POST', body: JSON.stringify(data) }),
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/guardians${qs ? '?' + qs : ''}`);
  },
};

export const pickupsAPI = {
  getHistory: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/pickups/history${qs ? '?' + qs : ''}`);
  },
  create: (formData) => multipartRequest('/pickups', formData),
  approve: (id, remarks) =>
    request(`/pickups/${id}/approve`, { method: 'POST', body: JSON.stringify({ remarks }) }),
  reject: (id, rejectionReason) =>
    request(`/pickups/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ rejectionReason }),
    }),
};

export const faceAPI = {
  register: (formData) => multipartRequest('/face/register-parent', formData),
  verify: (formData) => multipartRequest('/face/verify-parent', formData),
};
