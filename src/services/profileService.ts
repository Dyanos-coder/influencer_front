import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/profiles`;

export const profileService = {
    async getMyProfile() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération du profil');
        }

        return response.json();
    },

    async updateInfluencerProfile(data: any) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/influencer`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la mise à jour du profil');
        }

        return response.json();
    },

    async updateCompanyProfile(data: any) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/company`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la mise à jour du profil entreprise');
        }

        return response.json();
    },

    async updateAccount(data: any) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/account`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la mise à jour du compte');
        }

        return response.json();
    },

    async submitVerification(data: { documentBase64: string; socialLinks?: any }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/verification`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la soumission');
        }

        return response.json();
    },

    async searchInfluencers(params?: { category?: string; min_rate?: number; max_rate?: number; search?: string }) {
        const queryParams = new URLSearchParams();
        
        if (params?.category) queryParams.append('category', params.category);
        if (params?.min_rate) queryParams.append('min_rate', params.min_rate.toString());
        if (params?.max_rate) queryParams.append('max_rate', params.max_rate.toString());
        if (params?.search) queryParams.append('search', params.search);

        const url = `${API_URL}/search${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Erreur lors de la recherche d\'influenceurs');
        }

        return response.json();
    }
};