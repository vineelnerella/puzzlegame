const API_URL = 'http://localhost:5000/api';

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers
        };

        const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        if (response.status === 401 || response.status === 403) {
            // Token expired or invalid
            localStorage.removeItem('token');
            if (!window.location.pathname.includes('auth.html') && !window.location.pathname.includes('index.html')) {
                window.location.href = 'auth.html';
            }
        }
        return response;
    },

    async register(name, email, password) {
        const res = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return { success: true };
        }
        return { success: false, message: data.message };
    },

    async login(email, password) {
        const res = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            return { success: true };
        }
        return { success: false, message: data.message };
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    },

    isAuthenticated() {
        return !!localStorage.getItem('token');
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
};

// Global Auth Check for protected pages
document.addEventListener('DOMContentLoaded', () => {
    const protectedPages = ['game.html', 'dashboard.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage) && !api.isAuthenticated()) {
        window.location.href = 'auth.html';
    }

    // Update UI for logged in user
    const user = api.getUser();
    const authLinks = document.getElementById('auth-links');
    if (authLinks && user) {
        authLinks.innerHTML = `
            <a href="dashboard.html">Profile</a>
            <a href="#" onclick="api.logout()">Logout</a>
        `;
    }
});
