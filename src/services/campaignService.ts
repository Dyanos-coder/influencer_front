import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/campaigns`;

export const campaignService = {
    async createCampaign(campaignData: any) {
        const token = authService.getToken();
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(campaignData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error creating campaign');
        }

        return response.json();
    },

    async getMyCampaigns() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/my-campaigns`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch campaigns');
        }

        return response.json();
    },

    async getCampaigns() {
        // Get all campaigns (for public campaigns page)
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch campaigns');
        }

        return response.json();
    },

    async getCampaignDetails(id: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch campaign details');
        }

        return response.json();
    },

    async updateCampaign(id: string, campaignData: any) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(campaignData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error updating campaign');
        }

        return response.json();
    },

    async deleteCampaign(id: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la suppression de la campagne');
        }

        return response.json();
    },

    async getEventCampaigns() {
        // Get all event campaigns (public route)
        const response = await fetch(`${API_URL}/events`);

        if (!response.ok) {
            throw new Error('Failed to fetch event campaigns');
        }

        return response.json();
    },

    async applyToCampaign(campaignId: string, message: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/apply`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error applying to campaign');
        }

        return response.json();
    },

    async getApplicationStatus(campaignId: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/application-status`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch application status');
        }

        return response.json();
    },

    async getMyApplications() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/my-applications`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch my applications');
        }

        return response.json();
    },

    async getCampaignApplications(campaignId: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/applications`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch campaign applications');
        }

        return response.json();
    },

    async updateApplicationStatus(applicationId: string, status: 'accepted' | 'rejected') {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/applications/${applicationId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error updating application status');
        }

        return response.json();
    },

    async updateCampaignStatus(campaignId: string, payload: { status: 'draft' | 'open' | 'ongoing' | 'completed' | 'cancelled', progress?: number }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la mise à jour du statut de la campagne');
        }

        return response.json();
    },

    async getAllCompanyApplications() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/all-applications`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch all applications');
        }

        return response.json();
    },

    async updateInfluencerBudgets(campaignId: string, budgets: {[key: number]: number}) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/influencer-budgets`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ budgets })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error updating influencer budgets');
        }

        return response.json();
    },

    async rateInfluencer(influencerId: number, ratingData: { rating: number, comment: string, campaign_id: string }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/rate-influencer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                influencer_id: influencerId,
                ...ratingData
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error rating influencer');
        }

        return response.json();
    },

    async getInfluencerAcceptedCampaignsCount(influencerId: number): Promise<{ count: number }> {
        const response = await fetch(`${API_URL}/influencer/${influencerId}/accepted-count`);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error fetching influencer campaigns count');
        }

        return response.json();
    },

    async getInfluencerAcceptedCampaigns(influencerId: number): Promise<{ campaigns: any[] }> {
        const response = await fetch(`${API_URL}/influencer/${influencerId}/accepted-campaigns`);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error fetching influencer campaigns');
        }

        return response.json();
    },

    async submitComplaint(campaignId: string, complaintData: { influencer_id: number, reason: string, details: string }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/complaint`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(complaintData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de l\'envoi de la plainte');
        }

        return response.json();
    },

    async submitPublicationLink(campaignId: string, payload: { milestoneId: string, publicationUrl: string }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/publication-link`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de l\'enregistrement de la publication');
        }

        return response.json();
    },

    async reviewPublicationSubmission(campaignId: string, payload: { submissionId: string, status: 'approved' | 'rejected', rejectionReason?: string }) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/${campaignId}/publication-submission-status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la revue de la publication');
        }

        return response.json();
    }
};