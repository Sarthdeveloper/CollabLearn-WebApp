import axios from 'axios';

const api = axios.create({
  baseURL: 'https://collablearn-webapp-1.onrender.com', // Adjust the base URL as needed
  withCredentials: true, // Include cookies in requests
});

export default api;
