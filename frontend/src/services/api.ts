import axios from 'axios';

const API = axios.create({
  baseURL: 'http://192.168.0.108:8000', // 🔥 YOUR IP
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;