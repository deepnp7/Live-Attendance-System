import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000',
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = token; // Backend expects just token value or Bearer?
        // User prompt request says: "Authorization: <JWT_TOKEN>" (No Bearer prefix specified in prompts but usually best practice. Backend authMiddleware: const token = req.header('Authorization'); if (!token)... jwt.verify(token...))
        // So raw token is expected based on backend logic.
    }
    return config;
});

export default api;
