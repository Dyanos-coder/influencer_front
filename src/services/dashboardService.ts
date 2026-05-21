import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/dashboard`;

export const dashboardService = {
    async getDashboardStats() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch dashboard stats');
        }

        return response.json();
    },

    async getRecentActivities() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/activities`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch recent activities');
        }

        return response.json();
    },

    async getCampaignDistribution() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/campaign-distribution`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch campaign distribution');
        }

        return response.json();
    },

    async getUpcomingMilestones() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/upcoming-milestones`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch upcoming milestones');
        }

        return response.json();
    }
};