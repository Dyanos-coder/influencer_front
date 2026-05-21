const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/auth`;

export const authService = {
    async register(data: { email: string; password: string; role: 'company' | 'influencer' }) {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Une erreur est survenue lors de l\'inscription');
        }

        return response.json();
    },

    async login(data: { email: string; password: string }) {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Une erreur est survenue lors de la connexion');
        }

        const result = await response.json();

        // Save token to localStorage
        if (result.token) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('userRole', result.role);
        }

        return result;
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        window.location.href = '/auth/login';
    },

    async verifyToken() {
        const token = this.getToken();
        if (!token) return { valid: false };

        try {
            const response = await fetch(`${API_URL}/verify`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                // Token invalide
                return { valid: false };
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error verifying token:', error);
            return { valid: false };
        }
    },

    getToken() {
        return localStorage.getItem('token');
    },

    getUser() {
        const token = this.getToken();
        if (!token) return null;

        try {
            // Decode JWT token to get user info
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));

            const payload = JSON.parse(jsonPayload);
            return {
                userId: payload.userId,
                role: payload.role
            };
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    },

    isAuthenticated() {
        return !!localStorage.getItem('token');
    }
};