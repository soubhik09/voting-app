import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = (credentials) => API.post('/auth/login', credentials);
export const getProfile = () => API.get('/auth/me');
export const createVoter = (data) => API.post('/auth/create-voter', data);
export const getVoters = () => API.get('/auth/voters');
export const deleteVoter = (id) => API.delete(`/auth/voter/${id}`);

export const getParties = () => API.get('/vote/parties');
export const castVote = (partyId) => API.post('/vote/cast', { partyId });
export const getResults = () => API.get('/vote/results');

export default API;
