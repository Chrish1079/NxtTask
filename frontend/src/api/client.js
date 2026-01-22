const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('access_token');
}

function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const t = getToken();
    if (t) {
      // Remove any whitespace and ensure proper format
      const cleanToken = t.trim();
      headers['Authorization'] = `Bearer ${cleanToken}`;
    } else {
      console.warn('No token found in localStorage for authenticated request');
    }
  }
  return headers;
}

async function handleResponse(res) {
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    // If response isn't JSON, create error object
    if (!res.ok) {
      throw { status: res.status, error: text || `HTTP ${res.status} ${res.statusText}` };
    }
  }
  if (!res.ok) {
    // Only treat 401 as auth error (422 could be validation errors)
    if (res.status === 401) {
      const token = localStorage.getItem('access_token');
      console.log('401 error received. Token exists:', !!token, 'Error:', data?.error);
      if (token) {
        // Token exists but request was unauthorized - token is invalid
        console.log('Removing invalid token and logging out');
        localStorage.removeItem('access_token');
        window.dispatchEvent(new Event('auth-error'));
      }
    }
    throw { status: res.status, ...data };
  }
  return data;
}

export const api = {
  async get(path) {
    const r = await fetch(API_BASE + path, { headers: getHeaders() });
    return handleResponse(r);
  },
  async post(path, body) {
    const r = await fetch(API_BASE + path, {
      method: 'POST',
      headers: getHeaders(path.startsWith('/auth/') ? false : true),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse(r);
  },
  async patch(path, body) {
    const r = await fetch(API_BASE + path, {
      method: 'PATCH',
      headers: getHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse(r);
  },
  async put(path, body) {
    const r = await fetch(API_BASE + path, {
      method: 'PUT',
      headers: getHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse(r);
  },
  async delete(path) {
    const r = await fetch(API_BASE + path, { method: 'DELETE', headers: getHeaders() });
    if (r.status === 204) return null;
    return handleResponse(r);
  },
};

// Auth API uses /api/auth prefix
export const authApi = {
  register(username, email, password) {
    return api.post('/auth/register', { username, email, password });
  },
  login(username, password) {
    return api.post('/auth/login', { username, password });
  },
  me() {
    return api.get('/auth/me');
  },
};

export const tasksApi = {
  list: (page = 1, perPage = 10) => {
    const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    return api.get(`/tasks?${params}`);
  },
  get: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const notesApi = {
  list: (page = 1, perPage = 10) => {
    const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    return api.get(`/notes?${params}`);
  },
  get: (id) => api.get(`/notes/${id}`),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.patch(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  summarize: (id) => api.post(`/notes/${id}/summarize`),
};

