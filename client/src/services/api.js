import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);

export const getJobs = () => API.get('/jobs');
export const addJob = (data) => API.post('/jobs', data);
export const updateJob = (id, data) => API.put(`/jobs/${id}`, data);
export const deleteJob = (id) => API.delete(`/jobs/${id}`);

export const uploadCV = (job_id, formData) => API.post(`/ai/upload-cv/${job_id}`, formData);
export const analyzeCV = (job_id, data) => API.post(`/ai/analyze/${job_id}`, data);
export const getProfile = () => API.get('/auth/profile');
export const updateProfile = (data) => API.put('/auth/profile', data);
export const uploadProfileCV = (formData) => API.post('/auth/profile/cv', formData);
export default API;