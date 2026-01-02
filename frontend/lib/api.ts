import axios from 'axios';

// AUTO-DETECT or HARDCODE IP for external access
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://172.10.10.237:5260/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export default api;
