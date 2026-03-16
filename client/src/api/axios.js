import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/auth', // Adjust the base URL as needed
  withCredentials: true, // Include cookies in requests
});

export default api;