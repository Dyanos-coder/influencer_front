'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Campaign {
  id: number;
  title: string;
  budget: number;
  status: string;
}

interface ContactInfluencerPopupProps {
  isOpen: boolean;
  onClose: () => void;
  influencerId: number;
  influencerName: string;
  onSuccess?: () => void;
}

export default function ContactInfluencerPopup({
  isOpen,
  onClose,
  influencerId,
  influencerName,
  onSuccess
}: ContactInfluencerPopupProps) {
  const [reason, setReason] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState<number | null>(null);
  const [proposedBudget, setProposedBudget] = useState('');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isForCampaign, setIsForCampaign] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchActiveCampaigns();
    }
  }, [isOpen]);

  const fetchActiveCampaigns = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/campaigns/my-campaigns`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Toutes les campagnes:', data); // Debug
        // Filtrer les campagnes non terminées ou annulées
        const activeCampaigns = data.filter(
          (campaign: Campaign) => {
            // Accepter toutes les campagnes sauf 'completed' et 'cancelled'
            return campaign.status !== 'completed' && campaign.status !== 'cancelled';
          }
        );
        console.log('Campagnes filtrées:', activeCampaigns); // Debug
        setCampaigns(activeCampaigns);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des campagnes:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!reason.trim()) {
      setError('Veuillez décrire la raison du contact');
      return;
    }

    if (isForCampaign && !selectedCampaign) {
      setError('Veuillez sélectionner une campagne');
      return;
    }

    if (!proposedBudget || parseFloat(proposedBudget) <= 0) {
      setError('Veuillez indiquer un budget valide');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/initiate-contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          influencerId,
          reason,
          campaignId: isForCampaign ? selectedCampaign : null,
          proposedBudget: parseFloat(proposedBudget)
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Nouveau message envoyé avec succès - réinitialiser le formulaire et fermer
        setReason('');
        setSelectedCampaign(null);
        setProposedBudget('');
        onClose();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Erreur lors de l\'envoi du message');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Contacter {influencerName}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Type de contact */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type de contact
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={isForCampaign}
                  onChange={() => setIsForCampaign(true)}
                  className="mr-2"
                />
                <span className="text-gray-700 dark:text-gray-300">Pour une campagne</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={!isForCampaign}
                  onChange={() => setIsForCampaign(false)}
                  className="mr-2"
                />
                <span className="text-gray-700 dark:text-gray-300">Contact général</span>
              </label>
            </div>
          </div>

          {/* Raison du contact */}
          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Raison du contact <span className="text-red-500">*</span>
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Décrivez pourquoi vous souhaitez contacter cet influenceur..."
              required
            />
          </div>

          {/* Sélection de campagne (si applicable) */}
          {isForCampaign && (
            <div>
              <label htmlFor="campaign" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Campagne concernée <span className="text-red-500">*</span>
              </label>
              {campaigns.length === 0 ? (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-yellow-600 dark:text-yellow-400 text-sm">
                    Vous n'avez aucune campagne active. Créez d'abord une campagne avant de contacter un influenceur.
                  </p>
                </div>
              ) : (
                <select
                  id="campaign"
                  value={selectedCampaign || ''}
                  onChange={(e) => setSelectedCampaign(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required={isForCampaign}
                >
                  <option value="">Sélectionnez une campagne</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.title} (Budget: {campaign.budget?.toLocaleString()} FCFA)
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Budget proposé */}
          <div>
            <label htmlFor="budget" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Budget proposé (FCFA) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="budget"
              value={proposedBudget}
              onChange={(e) => setProposedBudget(e.target.value)}
              min="0"
              step="1000"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Ex: 500000"
              required
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Indiquez le budget que vous proposez pour cette collaboration
            </p>
          </div>

          {/* Info box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-blue-600 dark:text-blue-400 text-sm">
              ℹ️ Une fois ce message envoyé, vous pourrez consulter la conversation mais vous ne pourrez pas envoyer d'autres messages tant que l'influenceur n'aura pas répondu.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || (isForCampaign && campaigns.length === 0)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Envoi...' : 'Envoyer le message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}