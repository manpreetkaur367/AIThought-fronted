import axios from "axios";

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const addThought = (text) => {
  const userId = localStorage.getItem('userId');
  return API.post('/thoughts/add', { text, userId });
};
export const getAll = (userId) => API.get(`/thoughts/all/${userId}`);
export const updateCategory = (id, category) => API.put(`/thoughts/update/${id}`, { category });
export const deleteThought = (id) => API.delete(`/thoughts/delete/${id}`);
export const regenerateSummary = (id) => API.post(`/thoughts/regenerate/${id}`);

export const signup = (data) => API.post('/users/signup', data);
export const login = (data) => API.post('/users/login', data);
export const getProfile = (id) => API.get(`/users/profile/${id}`);

export default API;
