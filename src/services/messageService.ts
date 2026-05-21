const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Récupérer le token d'authentification
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

// Vérifier si une conversation existe avec un influenceur
export const checkExistingConversation = async (influencerId: number) => {
  const response = await fetch(`${API_BASE_URL}/messages/check-conversation/${influencerId}`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erreur lors de la vérification');
  }

  return response.json();
};

// Initier un contact avec un influenceur
export const initiateContact = async (data: {
  influencerId: number;
  reason: string;
  campaignId?: number | null;
  proposedBudget: number;
}) => {
  const response = await fetch(`${API_BASE_URL}/messages/initiate-contact`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erreur lors de l\'initiation du contact');
  }

  return response.json();
};

// Envoyer un message
export const sendMessage = async (data: {
  conversationId: string;
  content: string;
  receiverId: number;
}) => {
  const response = await fetch(`${API_BASE_URL}/messages/send`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erreur lors de l\'envoi du message');
  }

  return response.json();
};

// Récupérer toutes les conversations
export const getConversations = async () => {
  const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la récupération des conversations');
  }

  return response.json();
};

// Récupérer les messages d'une conversation
export const getMessages = async (conversationId: string) => {
  const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}/messages`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la récupération des messages');
  }

  return response.json();
};

// Vérifier si l'utilisateur peut envoyer des messages
export const canSendMessage = async (conversationId: string) => {
  const response = await fetch(`${API_BASE_URL}/messages/conversations/${conversationId}/can-send`, {
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la vérification');
  }

  return response.json();
};