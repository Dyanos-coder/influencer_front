import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/admin`;

export const adminService = {
    async getAllUsers() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération des utilisateurs');
        }

        return response.json();
    },

    async updateUserStatus(userId: number | string, status: string, reason?: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/users/${userId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status, reason })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la mise à jour du statut');
        }

        return response.json();
    },

    async suspendUser(userId: number | string, reason: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/users/${userId}/suspend`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ suspend: true, reason })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la suspension');
        }

        return response.json();
    },

    async unsuspendUser(userId: number | string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/users/${userId}/suspend`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ suspend: false })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la réactivation');
        }

        return response.json();
    },

    async deleteUser(userId: number | string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la suppression');
        }

        return response.json();
    },

    async getDashboardStats() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération des statistiques');
        }

        return response.json();
    },

    async getAllCampaigns() {
        const token = authService.getToken();
        
        const response = await fetch(`${API_URL}/campaigns`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération des campagnes');
        }

        return response.json();
    },

    async getAllComplaints() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/complaints`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la récupération des plaintes');
        }

        return response.json();
    },

    async getComplaintConversation(complaintId: number | string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/complaints/${complaintId}/conversation`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la récupération de la conversation');
        }

        return response.json();
    },

    async decideComplaint(
        complaintId: number | string,
        payload: { decision: 'approved' | 'rejected'; notes: string; suspension_hours?: number }
    ) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/complaints/${complaintId}/decision`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors du traitement de la plainte');
        }

        return response.json();
    }
};