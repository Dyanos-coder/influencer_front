import { authService } from './authService';

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/payments`;

export const paymentService = {
    async initiateCampaignPayment(campaignId: string, amount: number, returnUrl?: string, phoneNumber?: string, isRetry = false) {
        const token = authService.getToken();
        
        // Default URL if not provided (MoneyFusion uses a single return_url for both success/cancelled)
        const appUrl = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_FRONTEND_URL || '';
        const defaultReturnUrl = returnUrl || `${appUrl}/campaign-creation-studio/${campaignId}?payment_return=moneyfusion`;
        
        const response = await fetch(`${API_URL}/campaign/initiate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                campaign_id: campaignId,
                amount: amount,
                return_url: defaultReturnUrl,
                phone_number: phoneNumber || null,
                is_retry: isRetry
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de l\'initiation du paiement');
        }

        return response.json();
    },

    async getCampaignPaymentStatus(campaignId: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/campaign/${campaignId}/status`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la vérification du statut de paiement');
        }

        return response.json();
    },

    async confirmPayment(paymentId: number, transactionStatus: string, transactionId?: string) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                payment_id: paymentId,
                transaction_status: transactionStatus,
                transaction_id: transactionId || null
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la confirmation du paiement');
        }

        return response.json();
    },

    async getCompanyPaymentHistory() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/company/history`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération de l\'historique des paiements');
        }

        return response.json();
    },

    async requestWithdrawal(amount: number, paymentMethod: string, bankDetails?: any) {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/withdrawal/request`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                amount: amount,
                payment_method: paymentMethod,
                bank_details: bankDetails || null
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Erreur lors de la demande de retrait');
        }

        return response.json();
    },

    async getInfluencerWithdrawalHistory() {
        const token = authService.getToken();
        const response = await fetch(`${API_URL}/influencer/withdrawals`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la récupération de l\'historique des retraits');
        }

        return response.json();
    }
};