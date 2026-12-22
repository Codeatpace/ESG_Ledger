const API_BASE = '/api';

// API wrapper with error handling and token management
export const api = {
  get: async (url, token) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const res = await fetch(`${API_BASE}${url}`, { headers });
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  
  post: async (url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  
  put: async (url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  
  patch: async (url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const res = await fetch(`${API_BASE}${url}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  }
};
