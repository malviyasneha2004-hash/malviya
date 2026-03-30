import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const res = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
        localStorage.setItem('access_token', res.data.access);
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  profile: () => api.get('/auth/profile/'),
  reviewers: () => api.get('/auth/reviewers/'),
  allUsers: () => api.get('/auth/users/'),
};

export const papersAPI = {
  list: () => api.get('/papers/'),
  create: (data) => api.post('/papers/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  get: (id) => api.get(`/papers/${id}/`),
  updateStatus: (id, status) => api.patch(`/papers/${id}/status/`, { status }),
  assignReviewer: (id, reviewer_id) => api.post(`/papers/${id}/assign-reviewer/`, { reviewer_id }),
  autoAssign: (id) => api.post(`/papers/${id}/auto-assign/`),
};

export const reviewsAPI = {
  list: () => api.get('/reviews/'),
  create: (data) => api.post('/reviews/', data),
  myAssignments: () => api.get('/reviews/my-assignments/'),
  paperReviews: (paperId) => api.get(`/reviews/paper/${paperId}/`),
};

export const paymentsAPI = {
  createIntent: (data) => api.post('/payments/create-intent/', data),
  list: () => api.get('/payments/list/'),
};

export const scheduleAPI = {
  list: () => api.get('/schedule/'),
  generate: (data) => api.post('/schedule/generate/', data),
  rooms: () => api.get('/schedule/rooms/'),
};

export const proceedingsAPI = {
  generate: (data) => api.post('/proceedings/generate/', data, { responseType: 'blob' }),
};

export const chatbotAPI = {
  send: (message, history) => api.post('/chatbot/message/', { message, history }),
};

export const analyticsAPI = {
  stats: () => api.get('/analytics/stats/'),
};

export default api;