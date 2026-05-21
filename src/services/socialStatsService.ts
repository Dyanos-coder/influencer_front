import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/social-stats`;

export const socialStatsService = {
    /**
     * Récupérer les statistiques d'un réseau social
     */
    async fetchSocialStats(platform: string, url: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/fetch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ platform, url })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || error.error || 'Erreur lors de la récupération des statistiques');
        }

        return response.json();
    },

    /**
     * Mettre à jour le profil avec les statistiques récupérées
     */
    async updateProfileWithSocialStats(platform: string, url: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/update-profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ platform, url })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || error.error || 'Erreur lors de la mise à jour du profil');
        }

        return response.json();
    }
};