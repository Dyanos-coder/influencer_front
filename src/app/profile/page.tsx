'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { profileService } from '@/services/profileService';
import CountrySelect from '@/components/ui/CountrySelect';
import { ALL_LANGUAGES } from '@/data/languages';
import { authService } from '@/services/authService';
import { socialStatsService } from '@/services/socialStatsService';

interface SocialLink {
    platform: string;
    url: string;
    followers?: number;  // 🔥 Nombre d'abonnés pour ce réseau
}

interface AudienceData {
    country: string;
    percentage: number;
}





const CONTENT_TYPES = [
    "Mode & Lifestyle", "Beauté & Cosmétique", "Tech & Gadgets", "Humour & Divertissement",
    "Éducation & Motivation", "Business & Entrepreneuriat", "Voyage & Tourisme", "Cuisine & Gastronomie", "Sport & Fitness"
];

const CURRENCIES = ["XOF", "EUR", "USD", "CAD"];

const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};

export default function ProfilePage() {
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [role, setRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [verificationStatus, setVerificationStatus] = useState<string>('pending');

    // Tabs
    const [activeTab, setActiveTab] = useState('edit'); // Default to edit for now as per user focus? Or overview. Let's stick to overview as default usually, but user wants to edit.

    // Form State
    const [formData, setFormData] = useState({
        // Influencer fields
        first_name: '',
        last_name: '',
        bio: '',
        country: '',
        email: '',
        category: '',
        min_rate: '',
        // Company fields
        company_name: '',
        professional_email: '',
        ifu_number: '',
        description: '',
        website: '',
    });

    const [languages, setLanguages] = useState<string[]>([]);
    const [audienceData, setAudienceData] = useState<AudienceData[]>([]);
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

    // Verification
    const [idFile, setIdFile] = useState<File | null>(null);
    const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
    const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
    const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
    const [coverImagePreview, setCoverImagePreview] = useState<string | null>(null);
    const [idPreview, setIdPreview] = useState<string | null>(null);
    const [currency, setCurrency] = useState('XOF');

    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [fetchingStats, setFetchingStats] = useState<number | null>(null); // Index du lien en cours de récupération
    const [socialStats, setSocialStats] = useState<{ [key: number]: any }>({}); // Stats récupérées par index

    useEffect(() => {
        const fetchData = async () => {
            // ... Authentication check ...
            if (!authService.isAuthenticated()) {
                router.push('/auth/login');
                return;
            }
            const userRole = localStorage.getItem('userRole');
            setRole(userRole);

            try {
                const data = await profileService.getMyProfile();
                console.log('📥 Profil chargé depuis la BD:', data);
                
                // Parse statistics if it's a string
                let stats = {};
                if (data.statistics) {
                    if (typeof data.statistics === 'string') {
                        try {
                            stats = JSON.parse(data.statistics);
                            console.log('📊 Statistics parsées:', stats);
                        } catch (e) {
                            console.error('❌ Erreur parsing statistics:', e);
                            stats = {};
                        }
                    } else {
                        stats = data.statistics;
                        console.log('📊 Statistics (déjà objet):', stats);
                    }
                }

                // IMPORTANT: Remplacer statistics par la version parsée dans le profile
                const profileWithParsedStats = {
                    ...data,
                    statistics: stats // ✅ Version parsée avec youtube_followers, etc.
                };
                
                setProfile(profileWithParsedStats);
                console.log('✅ Profile sauvegardé avec statistics parsées:', profileWithParsedStats.statistics);
                
                if (data.verification_status) setVerificationStatus(data.verification_status);

                // Parse social_links if it's a string
                let socialLinksData = [];
                if (data.social_links) {
                    if (typeof data.social_links === 'string') {
                        try {
                            const parsed = JSON.parse(data.social_links);
                            if (Array.isArray(parsed)) {
                                socialLinksData = parsed;
                            } else if (typeof parsed === 'object') {
                                socialLinksData = Object.entries(parsed).map(([k, v]) => ({ 
                                    platform: k, 
                                    url: v as string 
                                }));
                            }
                        } catch (e) {
                            console.error('Error parsing social_links:', e);
                        }
                    } else if (Array.isArray(data.social_links)) {
                        socialLinksData = data.social_links;
                    } else if (typeof data.social_links === 'object') {
                        socialLinksData = Object.entries(data.social_links).map(([k, v]) => ({ 
                            platform: k, 
                            url: v as string 
                        }));
                    }
                }

                setFormData({
                    // Influencer fields
                    first_name: data.first_name || '',
                    last_name: data.last_name || '',
                    bio: data.bio || '',
                    country: stats.country || '',
                    email: data.email || '',
                    category: data.categories || '',
                    min_rate: data.min_rate || '',
                    // Company fields
                    company_name: data.company_name || '',
                    professional_email: data.email || '',
                    ifu_number: data.ifu_number || stats.ifu_number || '',
                    description: data.description || '',
                    website: data.website || '',
                });

                // Load statistics data
                if (stats.languages && Array.isArray(stats.languages)) {
                    setLanguages(stats.languages);
                }
                if (stats.audience && Array.isArray(stats.audience)) {
                    setAudienceData(stats.audience);
                }
                if (stats.currency) {
                    setCurrency(stats.currency);
                }

                // 🔥 IMPORTANT: Enrichir socialLinksData avec les followers depuis statistics
                console.log('📊 Enrichissement des social links avec les followers...');
                const enrichedSocialLinks = socialLinksData.map(link => {
                    const platformKey = `${link.platform.toLowerCase().replace(/\s/g, '_')}_followers`;
                    const followers = stats[platformKey];
                    
                    if (followers) {
                        console.log(`   ✅ ${link.platform}: ${followers} followers`);
                        return { ...link, followers };
                    } else {
                        console.log(`   ⚪ ${link.platform}: pas de followers définis`);
                        return link;
                    }
                });

                // Load social links (enrichis avec followers)
                setSocialLinks(enrichedSocialLinks);

                // Load images with cache busting
                const cacheBuster = `?t=${Date.now()}`;
                
                if (stats.profile_image) {
                    console.log('🖼️ Photo de profil trouvée dans stats');
                    // Don't add timestamp to base64 images, only to URLs
                    const imageUrl = stats.profile_image.startsWith('data:') 
                        ? stats.profile_image 
                        : `${stats.profile_image}${cacheBuster}`;
                    setProfileImagePreview(imageUrl);
                } else if (data.profile_image) {
                    console.log('🖼️ Photo de profil trouvée dans data');
                    const imageUrl = data.profile_image.startsWith('data:') 
                        ? data.profile_image 
                        : `${data.profile_image}${cacheBuster}`;
                    setProfileImagePreview(imageUrl);
                }

                if (stats.cover_image) {
                    console.log('🖼️ Photo de couverture trouvée');
                    // Don't add timestamp to base64 images, only to URLs
                    const imageUrl = stats.cover_image.startsWith('data:') 
                        ? stats.cover_image 
                        : `${stats.cover_image}${cacheBuster}`;
                    setCoverImagePreview(imageUrl);
                }

                // Load ID document preview if exists
                if (data.id_document) {
                    console.log('📄 Document ID trouvé');
                    setIdPreview(data.id_document);
                }

                // Load IFU document preview for companies
                if (data.ifu_document) {
                    console.log('📄 Document IFU trouvé');
                    setIdPreview(data.ifu_document);
                }

                console.log('✅ Chargement du profil terminé avec succès');

            } catch (error) {
                console.error('❌ Erreur lors du chargement du profil:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [router]);

    // Handlers
    const handleAudienceAdd = () => {
        setAudienceData([...audienceData, { country: 'Bénin', percentage: 0 }]);
    };

    const handleAudienceRemove = (index: number) => {
        const newData = [...audienceData];
        newData.splice(index, 1);
        setAudienceData(newData);
    };

    const handleAudienceChange = (index: number, field: keyof AudienceData, value: string | number) => {
        const newData = [...audienceData];
        newData[index] = { ...newData[index], [field]: value };
        setAudienceData(newData);
    };

    const handleLanguageToggle = (lang: string) => {
        if (languages.includes(lang)) {
            setLanguages(languages.filter(l => l !== lang));
        } else {
            setLanguages([...languages, lang]);
        }
    };

    const handleSocialAdd = () => setSocialLinks([...socialLinks, { platform: 'Instagram', url: '' }]);
    const handleSocialRemove = (idx: number) => {
        const updated = [...socialLinks];
        updated.splice(idx, 1);
        setSocialLinks(updated);
        
        // Nettoyer et réindexer les stats
        const updatedStats: { [key: number]: any } = {};
        Object.keys(socialStats).forEach(key => {
            const index = parseInt(key);
            if (index < idx) {
                updatedStats[index] = socialStats[index];
            } else if (index > idx) {
                updatedStats[index - 1] = socialStats[index];
            }
        });
        setSocialStats(updatedStats);
    };
    const handleSocialChange = (idx: number, field: keyof SocialLink, value: string | number) => {
        const updated = [...socialLinks];
        updated[idx] = { ...updated[idx], [field]: value };
        setSocialLinks(updated);
        
        // Si l'URL ou la plateforme change, nettoyer les stats et le champ followers
        if (field === 'url' || field === 'platform') {
            const newStats = { ...socialStats };
            delete newStats[idx];
            setSocialStats(newStats);
            // Réinitialiser aussi le champ followers
            updated[idx].followers = undefined;
            setSocialLinks(updated);
        }
    };

    const handleFetchSocialStats = async (index: number) => {
        const link = socialLinks[index];
        
        if (!link.url || !link.url.trim()) {
            return;
        }

        // Vérifier que la plateforme est supportée
        const supportedPlatforms = ['YouTube', 'Instagram', 'TikTok'];
        if (!supportedPlatforms.includes(link.platform)) {
            return;
        }

        setFetchingStats(index);

        try {
            const result = await socialStatsService.fetchSocialStats(link.platform, link.url);
            
            if (result.success) {
                // Stocker les stats pour affichage
                setSocialStats(prev => ({
                    ...prev,
                    [index]: result
                }));

                // 🔥 IMPORTANT: Mettre à jour le champ followers dans socialLinks
                if (result.subscribers) {
                    const updatedLinks = [...socialLinks];
                    updatedLinks[index] = {
                        ...updatedLinks[index],
                        followers: result.subscribers
                    };
                    setSocialLinks(updatedLinks);
                    console.log(`✅ Champ followers mis à jour pour ${link.platform}: ${result.subscribers}`);
                }

                // Mettre à jour automatiquement le profil
                try {
                    console.log(`📊 Appel updateProfileWithSocialStats pour ${link.platform}...`);
                    const updateResult = await socialStatsService.updateProfileWithSocialStats(link.platform, link.url);
                    console.log('✅ Profil mis à jour avec les stats:', updateResult);
                    
                    // IMPORTANT: Recharger le profil pour avoir les statistics à jour
                    console.log('🔄 Rechargement du profil pour synchroniser les statistics...');
                    const freshProfile = await profileService.getMyProfile();
                    
                    // Parser les statistics du profil rechargé
                    let freshStats = {};
                    if (freshProfile.statistics) {
                        if (typeof freshProfile.statistics === 'string') {
                            try {
                                freshStats = JSON.parse(freshProfile.statistics);
                                console.log('📊 Statistics fraîches parsées:', freshStats);
                            } catch (e) {
                                console.error('❌ Erreur parsing statistics:', e);
                                freshStats = {};
                            }
                        } else {
                            freshStats = freshProfile.statistics;
                        }
                    }
                    
                    // Mettre à jour le profile avec les statistics parsées
                    const profileWithParsedStats = {
                        ...freshProfile,
                        statistics: freshStats
                    };
                    
                    setProfile(profileWithParsedStats);
                    console.log('✅ Profil rechargé avec statistics parsées:');
                    console.log('   - youtube_followers:', freshStats.youtube_followers);
                    console.log('   - tiktok_followers:', freshStats.tiktok_followers);
                    console.log('   - followers (total):', freshStats.followers);
                    
                    // 🔥 IMPORTANT: Mettre à jour socialLinks avec les nouveaux followers
                    const updatedLinksWithStats = socialLinks.map(link => {
                        const platformKey = `${link.platform.toLowerCase().replace(/\s/g, '_')}_followers`;
                        const followers = freshStats[platformKey];
                        
                        if (followers !== undefined) {
                            console.log(`   🔄 Mise à jour ${link.platform} avec ${followers} followers`);
                            return { ...link, followers };
                        }
                        return link;
                    });
                    setSocialLinks(updatedLinksWithStats);
                } catch (updateError: any) {
                    console.error('❌ Erreur mise à jour profil:', updateError);
                }
            } else {
                setSocialStats(prev => ({
                    ...prev,
                    [index]: { error: result.message || result.error }
                }));
            }
        } catch (error: any) {
            console.error('Erreur récupération stats:', error);
            setSocialStats(prev => ({
                ...prev,
                [index]: { error: error.message }
            }));
        } finally {
            setFetchingStats(null);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'profile' | 'cover') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            console.log(`🖼️ Fichier sélectionné (${type}):`, file.name, file.size, 'bytes');
            
            if (type === 'id') {
                setIdFile(file);
                const preview = URL.createObjectURL(file);
                setIdPreview(preview);
                console.log('✅ ID document preview set:', preview);
            }
            if (type === 'profile') {
                setProfileImageFile(file);
                const preview = URL.createObjectURL(file);
                setProfileImagePreview(preview);
                console.log('✅ Profile image preview set:', preview);
            }
            if (type === 'cover') {
                setCoverImageFile(file);
                const preview = URL.createObjectURL(file);
                setCoverImagePreview(preview);
                console.log('✅ Cover image preview set:', preview);
            }
        } else {
            console.log('❌ Aucun fichier sélectionné');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('🚀 handleSubmit appelé, role:', role);
        setSubmitting(true);
        setMessage(null);

        try {
            console.log('💾 Début de l\'enregistrement du profil...', 'Role:', role);
            
            // Récupération automatique des stats manquantes pour les réseaux sociaux
            if (role === 'influencer') {
                const supportedPlatforms = ['YouTube', 'Instagram', 'TikTok'];
                for (let i = 0; i < socialLinks.length; i++) {
                    const link = socialLinks[i];
                    // Si c'est une plateforme supportée, qu'il y a une URL, et qu'on n'a pas déjà les stats (ou qu'il y a eu une erreur)
                    const hasValidStats = socialStats[i] && socialStats[i].success && !socialStats[i].error;
                    if (supportedPlatforms.includes(link.platform) && link.url && !hasValidStats) {
                        console.log(`📊 Récupération automatique des stats pour ${link.platform} (index ${i})...`);
                        await handleFetchSocialStats(i);
                        // Petite pause pour éviter les rate limits
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                }
            }
            
            if (role === 'company') {
                // Company Profile Update
                // Handle Logo Image
                let logoBase64 = profile?.logo_url;
                if (profileImageFile) {
                    console.log('🖼️ Compression du logo...');
                    logoBase64 = await compressImage(profileImageFile);
                }

                // Handle Cover Image
                let coverImageBase64 = profile?.statistics?.cover_image;
                if (coverImageFile) {
                    console.log('🖼️ Compression de la bannière...');
                    coverImageBase64 = await compressImage(coverImageFile);
                }

                const companyPayload = {
                    company_name: formData.company_name,
                    professional_email: formData.professional_email,
                    description: formData.description,
                    website: formData.website,
                    ifu_number: formData.ifu_number,
                    logo_url: logoBase64,
                    cover_image: coverImageBase64,
                };

                console.log('📤 Envoi des données entreprise:', companyPayload);
                await profileService.updateCompanyProfile(companyPayload);

                // Handle IFU Document Upload if Present
                if (idFile) {
                    console.log('📄 Upload du document IFU...');
                    const base64 = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.readAsDataURL(idFile);
                        reader.onload = () => resolve(reader.result as string);
                        reader.onerror = reject;
                    });
                    
                    const verificationResult = await profileService.submitVerification({ documentBase64: base64 });
                    console.log('✅ Document IFU envoyé, statut:', verificationResult.verification_status);
                    setVerificationStatus('submitted');
                }

            } else {
                // Influencer Profile Update
                // Calculate total percentage
                const totalAudience = audienceData.reduce((acc, curr) => acc + Number(curr.percentage), 0);
                if (audienceData.length > 0 && totalAudience > 100) {
                    setMessage({ type: 'error', text: "La somme des pourcentages d'audience ne peut pas dépasser 100%." });
                    setSubmitting(false);
                    return;
                }
            
            // Handle Profile Image
            let profileImageBase64 = profile?.statistics?.profile_image; // Keep existing if not changed
            if (profileImageFile) {
                console.log('🖼️ Compression de la photo de profil...', profileImageFile.name);
                profileImageBase64 = await compressImage(profileImageFile);
                console.log('✅ Photo de profil compressée, taille base64:', profileImageBase64.length, 'caractères');
            } else {
                console.log('ℹ️ Pas de nouvelle photo de profil, conservation de l\'existante');
            }

            // Handle Cover Image
            let coverImageBase64 = profile?.statistics?.cover_image;
            if (coverImageFile) {
                console.log('🖼️ Compression de la photo de couverture...', coverImageFile.name);
                coverImageBase64 = await compressImage(coverImageFile);
                console.log('✅ Photo de couverture compressée, taille base64:', coverImageBase64.length, 'caractères');
            } else {
                console.log('ℹ️ Pas de nouvelle photo de couverture, conservation de l\'existante');
            }

            // Prepare Payload
            // Using 'statistics' field to store extra structure including profile image
            console.log('\n🔍 ========== PRÉPARATION DES STATISTICS ==========');
            console.log('📊 profile.statistics AVANT spread:', profile?.statistics);
            console.log('   Type:', typeof profile?.statistics);
            
            // 🔥 IMPORTANT: Parser les statistics si c'est une string
            let currentStats = {};
            if (profile?.statistics) {
                if (typeof profile.statistics === 'string') {
                    try {
                        currentStats = JSON.parse(profile.statistics);
                        console.log('📊 Statistics parsées depuis string:', currentStats);
                    } catch (e) {
                        console.error('❌ Erreur parsing statistics:', e);
                        currentStats = {};
                    }
                } else {
                    currentStats = profile.statistics;
                }
            }
            
            console.log('   youtube_followers dans currentStats:', currentStats.youtube_followers);
            console.log('   tiktok_followers dans currentStats:', currentStats.tiktok_followers);
            console.log('   instagram_followers dans currentStats:', currentStats.instagram_followers);
            console.log('   followers dans currentStats:', currentStats.followers);
            
            // 🔥 NOUVEAU: Extraire les followers depuis les champs socialLinks
            let totalFollowers = 0;
            console.log('\n📊 ========== EXTRACTION FOLLOWERS DEPUIS SOCIAL LINKS ==========');
            
            socialLinks.forEach((link, index) => {
                if (link.followers && link.followers > 0) {
                    const platformKey = `${link.platform.toLowerCase().replace(/\s/g, '_')}_followers`;
                    currentStats[platformKey] = link.followers;
                    totalFollowers += link.followers;
                    console.log(`   ✅ ${platformKey}: ${link.followers}`);
                } else {
                    console.log(`   ⚪ ${link.platform}: aucun follower défini`);
                }
            });
            
            // Mettre à jour le total
            currentStats['followers'] = totalFollowers;
            console.log(`   📊 Total followers: ${totalFollowers}`);
            console.log('✅ ========== FIN EXTRACTION FOLLOWERS ==========\n');
            
            const statisticsDetails = {
                ...currentStats, // Keep other stats FIRST + followers mis à jour
                // Then override with new values
                languages: languages,
                audience: audienceData,
                country: formData.country,
                currency: currency,
                // Images go LAST to ensure they override old ones
                profile_image: profileImageBase64,
                cover_image: coverImageBase64
            };

            console.log('\n📦 statisticsDetails APRÈS création:');
            console.log('  - youtube_followers:', statisticsDetails.youtube_followers);
            console.log('  - tiktok_followers:', statisticsDetails.tiktok_followers);
            console.log('  - instagram_followers:', statisticsDetails.instagram_followers);
            console.log('  - followers (total):', statisticsDetails.followers);
            console.log('  - languages:', statisticsDetails.languages);
            console.log('  - audience:', statisticsDetails.audience);
            console.log('  - profile_image présente?', !!statisticsDetails.profile_image);
            console.log('  - cover_image présente?', !!statisticsDetails.cover_image);
            console.log('✅ ========== FIN PRÉPARATION ==========\n');

            const payload = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                bio: formData.bio,
                categories: formData.category,
                min_rate: formData.min_rate,
                social_links: socialLinks,
                statistics: statisticsDetails
            };

            console.log('📤 Envoi des données:', payload);

            await profileService.updateInfluencerProfile(payload);

            // Handle ID Upload if Present
            if (idFile) {
                console.log('📄 Upload du document d\'identité...');
                const base64 = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.readAsDataURL(idFile);
                    reader.onload = () => resolve(reader.result as string);
                    reader.onerror = reject;
                });
                
                const verificationResult = await profileService.submitVerification({ documentBase64: base64 });
                console.log('✅ Document d\'identité envoyé, statut:', verificationResult.verification_status);
                setVerificationStatus('submitted');
            }
        }

            console.log('✅ Profil sauvegardé avec succès !');
            setMessage({ type: 'success', text: 'Profil mis à jour avec succès !' });
            setShowSuccessPopup(true);

            // Auto-hide popup after 3 seconds
            setTimeout(() => {
                setShowSuccessPopup(false);
            }, 3000);

            // Refresh - Rechargement complet du profil
            console.log('🔄 Rechargement du profil depuis la BD...');
            const updated = await profileService.getMyProfile();
            console.log('📥 Profil rechargé:', updated);
            
            // Update verification status from fresh data
            if (updated.verification_status) {
                console.log('📋 Nouveau statut de vérification:', updated.verification_status);
                setVerificationStatus(updated.verification_status);
            }

            // Re-parse and update all states with fresh data
            let freshStats = {};
            if (updated.statistics) {
                if (typeof updated.statistics === 'string') {
                    try {
                        freshStats = JSON.parse(updated.statistics);
                        console.log('📊 Statistics parsées après enregistrement:', freshStats);
                        console.log('   - youtube_followers:', freshStats.youtube_followers);
                        console.log('   - tiktok_followers:', freshStats.tiktok_followers);
                        console.log('   - instagram_followers:', freshStats.instagram_followers);
                        console.log('   - followers (total):', freshStats.followers);
                    } catch (e) {
                        console.error('❌ Erreur parsing statistics après save:', e);
                        freshStats = {};
                    }
                } else {
                    freshStats = updated.statistics;
                }
            }
            
            // 🔥 IMPORTANT: Mettre à jour le profile avec les statistics PARSÉES
            const profileWithParsedStats = {
                ...updated,
                statistics: freshStats
            };
            setProfile(profileWithParsedStats);
            console.log('✅ Profile state mis à jour avec statistics parsées');

            // Update images from fresh data with CACHE BUSTING
            const cacheBuster = `?t=${Date.now()}`;
            
            if (freshStats.profile_image) {
                console.log('🖼️ Mise à jour photo de profil depuis BD');
                // Add cache buster to force refresh
                const imageUrl = freshStats.profile_image.startsWith('data:') 
                    ? freshStats.profile_image 
                    : `${freshStats.profile_image}${cacheBuster}`;
                setProfileImagePreview(imageUrl);
            }
            
            if (freshStats.cover_image) {
                console.log('🖼️ Mise à jour photo de couverture depuis BD');
                // Add cache buster to force refresh
                const imageUrl = freshStats.cover_image.startsWith('data:') 
                    ? freshStats.cover_image 
                    : `${freshStats.cover_image}${cacheBuster}`;
                setCoverImagePreview(imageUrl);
            }

            // Update other stats
            if (freshStats.languages) {
                setLanguages(freshStats.languages);
            }
            if (freshStats.audience) {
                setAudienceData(freshStats.audience);
            }
            if (freshStats.currency) {
                setCurrency(freshStats.currency);
            }

            // Parse and update social links
            let freshSocialLinks = [];
            if (updated.social_links) {
                if (typeof updated.social_links === 'string') {
                    try {
                        freshSocialLinks = JSON.parse(updated.social_links);
                    } catch (e) {
                        freshSocialLinks = [];
                    }
                } else {
                    freshSocialLinks = updated.social_links;
                }
                
                if (Array.isArray(freshSocialLinks)) {
                    // 🔥 Enrichir avec les followers depuis freshStats
                    console.log('📊 Enrichissement des social links avec followers après reload...');
                    const enrichedLinks = freshSocialLinks.map(link => {
                        const platformKey = `${link.platform.toLowerCase().replace(/\s/g, '_')}_followers`;
                        const followers = freshStats[platformKey];
                        
                        if (followers) {
                            console.log(`   ✅ ${link.platform}: ${followers} followers`);
                            return { ...link, followers };
                        }
                        return link;
                    });
                    setSocialLinks(enrichedLinks);
                }
            }

            // Update form data
            if (role === 'company') {
                setFormData({
                    ...formData,
                    company_name: updated.company_name || '',
                    professional_email: updated.email || '',
                    description: updated.description || '',
                    website: updated.website || '',
                    ifu_number: updated.ifu_number || ''
                });
            } else {
                setFormData({
                    ...formData,
                    first_name: updated.first_name || '',
                    last_name: updated.last_name || '',
                    bio: updated.bio || '',
                    category: updated.categories || '',
                    min_rate: updated.min_rate || '',
                    country: freshStats.country || '',
                    email: updated.email || ''
                });
            }

            // Clear file inputs to avoid re-uploading
            setProfileImageFile(null);
            setCoverImageFile(null);
            setIdFile(null);

        } catch (err: any) {
            console.error('❌ Erreur lors de la sauvegarde:', err);
            setMessage({ type: 'error', text: err.message || 'Erreur lors de la mise à jour.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-text-secondary font-medium">Chargement de votre profil...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background pb-20">
            <Header />

            {/* Success Popup Modal */}
            {showSuccessPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSuccessPopup(false)}></div>
                    
                    {/* Modal */}
                    <div className="relative bg-white dark:bg-card rounded-2xl shadow-2xl p-8 max-w-md w-full animate-scale-up border-2 border-success/20">
                        <div className="text-center">
                            {/* Success Icon */}
                            <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-once">
                                <Icon name="CheckCircleIcon" size={48} className="text-success" />
                            </div>
                            
                            {/* Title */}
                            <h3 className="text-2xl font-headline font-bold text-text-primary mb-2">
                                Profil Enregistré !
                            </h3>
                            
                            {/* Message */}
                            <p className="text-base text-text-secondary mb-6 leading-relaxed">
                                {role === 'company' 
                                    ? "Vos informations ont été mises à jour avec succès. Votre profil entreprise est maintenant complet et vous pouvez lancer des campagnes."
                                    : "Vos informations ont été mises à jour avec succès. Votre profil est maintenant complet et visible par les entreprises."
                                }
                            </p>
                            
                            {/* Close Button */}
                            <button
                                onClick={() => setShowSuccessPopup(false)}
                                className="px-8 py-3 bg-success hover:bg-success/90 text-white font-bold rounded-lg transition-all shadow-lg hover:shadow-xl"
                            >
                                Parfait !
                            </button>
                        </div>
                        
                        {/* Close X */}
                        <button
                            onClick={() => setShowSuccessPopup(false)}
                            className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full transition-colors"
                        >
                            <Icon name="XMarkIcon" size={20} className="text-text-tertiary" />
                        </button>
                    </div>
                </div>
            )}

            <div className="pt-24 px-4 max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-text-primary">
                            Mon Profil Complet
                        </h1>
                        <p className="text-text-secondary">Renseignez toutes les informations pour maximiser vos chances d'être sélectionné.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${verificationStatus === 'verified' ? 'bg-success/10 text-success border-success/20' :
                            verificationStatus === 'submitted' ? 'bg-warning/10 text-warning border-warning/20' :
                                'bg-error/10 text-error border-error/20'
                            }`}>
                            {verificationStatus === 'verified' ? 'Compte Vérifié' : verificationStatus === 'submitted' ? 'Vérification en cours' : 'Non Vérifié'}
                        </span>
                    </div>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg mb-6 flex items-center gap-2 animate-slide-up ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                        <Icon name={message.type === 'success' ? 'CheckCircleIcon' : 'ExclamationTriangleIcon'} size={20} />
                        <span>{message.text}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">

                    {/* Company Profile Form */}
                    {role === 'company' && (
                        <>
                            {/* Section 1: Informations Entreprise */}
                            <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-company">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                                    <Icon name="BuildingOfficeIcon" size={24} className="text-brand-primary" />
                                    Informations Entreprise
                                </h2>

                                {/* Bannière Entreprise */}
                                <div className="mb-8">
                                    <label className="block text-sm font-bold text-text-primary mb-2">Bannière de l'Entreprise</label>
                                    <div className="w-full h-48 rounded-xl border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden group cursor-pointer bg-muted hover:bg-muted/80 transition-colors">
                                        {coverImagePreview ? (
                                            <AppImage 
                                                key={`cover-${coverImagePreview.substring(0, 50)}`}
                                                src={coverImagePreview} 
                                                alt="Bannière" 
                                                className="w-full h-full object-cover" 
                                            />
                                        ) : (
                                            <div className="text-center">
                                                <Icon name="PhotoIcon" size={48} className="text-text-tertiary mx-auto mb-2 opacity-50" />
                                                <p className="text-sm text-text-tertiary font-medium">Cliquez pour ajouter une bannière</p>
                                                <p className="text-xs text-text-tertiary mt-1">Format recommandé: Paysage</p>
                                            </div>
                                        )}
                                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} className="absolute inset-0 opacity-0 cursor-pointer z-20" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Icon name="PencilSquareIcon" size={32} className="text-white" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row gap-8 mb-6">
                                    {/* Logo Entreprise */}
                                    <div className="flex-shrink-0">
                                        <label className="block text-sm font-medium text-text-primary mb-2 text-center">Logo de l'Entreprise</label>
                                        <div className="w-32 h-32 rounded-full border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden group cursor-pointer bg-muted hover:bg-muted/80 transition-colors">
                                            {profileImagePreview ? (
                                                <AppImage 
                                                    key={`profile-${profileImagePreview.substring(0, 50)}`}
                                                    src={profileImagePreview} 
                                                    alt="Logo" 
                                                    className="w-full h-full object-cover" 
                                                />
                                            ) : (
                                                <Icon name="CameraIcon" size={32} className="text-text-tertiary" />
                                            )}
                                            <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'profile')} className="absolute inset-0 opacity-0 cursor-pointer z-20" />
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Icon name="PencilSquareIcon" size={24} className="text-white" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-text-primary mb-1">Nom de l'Entreprise *</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                                value={formData.company_name}
                                                onChange={e => setFormData({ ...formData, company_name: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-text-primary mb-1">Email Professionnel *</label>
                                            <input
                                                type="email"
                                                required
                                                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                                value={formData.professional_email}
                                                onChange={e => setFormData({ ...formData, professional_email: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-text-primary mb-1">Numéro IFU *</label>
                                            <input
                                                type="text"
                                                required
                                                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                                value={formData.ifu_number}
                                                onChange={e => setFormData({ ...formData, ifu_number: e.target.value })}
                                                placeholder="Ex: 1234567890123"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-text-primary mb-1">Site Web</label>
                                            <input
                                                type="url"
                                                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                                value={formData.website}
                                                onChange={e => setFormData({ ...formData, website: e.target.value })}
                                                placeholder="https://example.com"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-1">Description de l'Entreprise *</label>
                                    <textarea
                                        required
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none h-28 resize-none"
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Présentez votre entreprise, votre activité et votre secteur..."
                                    />
                                </div>
                            </div>

                            {/* Section 2: Vérification IFU */}
                            <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-verification">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                                    <Icon name="ShieldCheckIcon" size={24} className="text-success" />
                                    Vérification IFU
                                </h2>
                                <p className="text-sm text-text-secondary mb-4">
                                    Pour valider votre entreprise, veuillez télécharger une copie de votre attestation IFU.
                                </p>
                                
                                {verificationStatus === 'verified' ? (
                                    <div className="bg-success/10 border border-success/20 rounded-lg p-6">
                                        <div className="flex items-center gap-3">
                                            <Icon name="CheckBadgeIcon" size={32} className="text-success" />
                                            <div>
                                                <p className="font-bold text-success">Document IFU vérifié</p>
                                                <p className="text-sm text-text-secondary">Votre entreprise a été validée avec succès</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-brand-accent transition-colors cursor-pointer relative group bg-muted/30">
                                        {(idFile || idPreview) ? (
                                            <div className="flex items-center gap-3">
                                                <Icon name="DocumentCheckIcon" size={32} className="text-success" />
                                                <div className="flex-1">
                                                    <p className="font-bold text-text-primary">
                                                        {idFile ? idFile.name : 'Attestation IFU téléchargée'}
                                                    </p>
                                                    {idFile && <p className="text-xs text-text-tertiary">{(idFile.size / 1024).toFixed(2)} KB</p>}
                                                    {idPreview && !idFile && <p className="text-xs text-text-secondary">Document enregistré - Cliquez pour changer</p>}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIdFile(null);
                                                        setIdPreview('');
                                                    }}
                                                    className="p-2 rounded-full hover:bg-error/10 text-error transition-colors"
                                                >
                                                    <Icon name="TrashIcon" size={20} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <Icon name="CloudArrowUpIcon" size={48} className="text-text-tertiary mx-auto mb-2 opacity-50" />
                                                <p className="text-text-primary font-medium">Cliquez pour télécharger votre attestation IFU</p>
                                                <p className="text-xs text-text-tertiary mt-1">Format accepté: PDF, JPG, PNG</p>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*,application/pdf"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setIdFile(file);
                                                    // Create preview
                                                    const reader = new FileReader();
                                                    reader.readAsDataURL(file);
                                                    reader.onload = () => setIdPreview(reader.result as string);
                                                }
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer z-20"
                                        />
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* Influencer Profile Form */}
                    {role === 'influencer' && (
                        <>
                            {/* Section 1: Informations Personnelles */}
                            <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-personal">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                                    <Icon name="UserCircleIcon" size={24} className="text-brand-primary" />
                                    Informations Personnelles
                                </h2>

                                {/* Cover Image */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-text-primary mb-2">Photo de Couverture (Carte)</label>
                            <div className="w-full h-48 rounded-xl border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden group cursor-pointer bg-muted hover:border-brand-accent transition-all">
                                {coverImagePreview ? (
                                    <>
                                        <img src={coverImagePreview} alt="Cover" className="w-full h-full object-cover" key={coverImagePreview} />
                                        <div className="absolute top-3 right-3 bg-brand-accent text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg pointer-events-none z-10">
                                            <Icon name="PencilIcon" size={14} />
                                            Modifier
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center">
                                        <Icon name="PhotoIcon" size={48} className="text-text-tertiary mx-auto mb-2 opacity-50" />
                                        <p className="text-sm text-text-tertiary font-medium">Cliquez pour ajouter une photo de couverture</p>
                                        <p className="text-xs text-text-tertiary mt-1">Format recommandé: Paysage</p>
                                    </div>
                                )}
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} className="absolute inset-0 opacity-0 cursor-pointer z-20" />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                    <div className="text-center">
                                        <Icon name="PencilSquareIcon" size={32} className="text-white mx-auto mb-2" />
                                        <p className="text-white font-bold text-sm">Cliquez pour changer</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 mb-6">
                            {/* Profile Image */}
                            <div className="flex-shrink-0">
                                <label className="block text-sm font-medium text-text-primary mb-2 text-center">Photo de Profil</label>
                                <div className="w-32 h-32 rounded-full border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden group cursor-pointer bg-muted hover:border-brand-accent transition-all">
                                    {profileImagePreview ? (
                                        <>
                                            <img src={profileImagePreview} alt="Profile" className="w-full h-full object-cover" key={profileImagePreview} />
                                            <div className="absolute bottom-0 right-0 bg-brand-accent text-white p-2 rounded-full shadow-lg pointer-events-none z-10">
                                                <Icon name="PencilIcon" size={16} />
                                            </div>
                                        </>
                                    ) : (
                                        <Icon name="CameraIcon" size={32} className="text-text-tertiary" />
                                    )}
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'profile')} className="absolute inset-0 opacity-0 cursor-pointer z-20" />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full pointer-events-none z-10">
                                        <div className="text-center">
                                            <Icon name="PencilSquareIcon" size={24} className="text-white mx-auto mb-1" />
                                            <p className="text-white font-bold text-xs">Modifier</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-1">Prénom *</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                        value={formData.first_name}
                                        onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-1">Nom *</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                        value={formData.last_name}
                                        onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-1">Email</label>
                                    <input
                                        type="email"
                                        disabled
                                        className="w-full px-4 py-2.5 bg-muted border border-border rounded-lg text-text-secondary cursor-not-allowed"
                                        value={formData.email}
                                    />
                                    <p className="text-xs text-text-tertiary mt-1">Contactez le support pour changer d'email.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-1">Pays de résidence *</label>
                                    <CountrySelect
                                        value={formData.country}
                                        onChange={(val) => setFormData({ ...formData, country: val })}
                                        placeholder="Sélectionner..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-text-primary mb-1">Bio / A propos *</label>
                            <textarea
                                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none h-28 resize-none"
                                value={formData.bio}
                                onChange={e => setFormData({ ...formData, bio: e.target.value })}
                                placeholder="Présentez-vous, votre style et votre expérience en quelques phrases..."
                            />
                        </div>
                    </div>

                    {/* Section 2: Profil Professionnel */}
                    <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-pro">
                        <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                            <Icon name="BriefcaseIcon" size={24} className="text-brand-secondary" />
                            Profil Professionnel
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">Type de Contenu Principal *</label>
                                <select
                                    required
                                    className="w-full px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                    value={formData.category} // Assuming one category primarily, or mapped to categories string
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="">Sélectionner une catégorie...</option>
                                    {CONTENT_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">Prix Moyen par Publication *</label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="flex-1 px-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-brand-accent focus:outline-none"
                                        value={formData.min_rate}
                                        onChange={e => setFormData({ ...formData, min_rate: e.target.value })}
                                        placeholder="Ex: 25000"
                                    />
                                    <select
                                        className="w-24 px-3 py-2.5 bg-background border border-border rounded-lg focus:outline-none font-bold text-text-secondary"
                                        value={currency}
                                        onChange={e => setCurrency(e.target.value)}
                                    >
                                        {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-text-primary mb-2">Langues parlées</label>
                            <div className="flex flex-wrap gap-2">
                                {ALL_LANGUAGES.map(lang => (
                                    <button
                                        key={lang}
                                        type="button"
                                        onClick={() => handleLanguageToggle(lang)}
                                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${languages.includes(lang)
                                            ? 'bg-brand-primary text-white border-brand-primary hover:bg-brand-primary/90'
                                            : 'bg-background text-text-secondary border-border hover:border-brand-primary'
                                            }`}
                                    >
                                        {lang}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Audience & Géographie */}
                    <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-audience">
                        <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                            <Icon name="GlobeAltIcon" size={24} className="text-brand-accent" />
                            Audience & Géographie
                        </h2>
                        <p className="text-sm text-text-secondary mb-4">Indiquez la répartition géographique de votre audience (Pays principal, etc.).</p>

                        <div className="space-y-3">
                            {audienceData.map((stat, index) => (
                                <div key={index} className="flex gap-3 items-center">
                                    <CountrySelect
                                        value={stat.country}
                                        onChange={(val) => handleAudienceChange(index, 'country', val)}
                                        placeholder="Sélectionner un pays"
                                        className="flex-1"
                                    />
                                    <div className="relative w-32">
                                        <input
                                            type="number"
                                            min="0"
                                            max="100" // Not strict
                                            className="w-full pl-4 pr-8 py-2.5 bg-background border border-border rounded-lg focus:outline-none text-right"
                                            value={stat.percentage}
                                            onChange={e => handleAudienceChange(index, 'percentage', parseFloat(e.target.value) || 0)}
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary">%</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleAudienceRemove(index)}
                                        className="p-2.5 text-error hover:bg-error/10 rounded-lg transition-colors"
                                    >
                                        <Icon name="TrashIcon" size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={handleAudienceAdd}
                            className="mt-4 text-sm font-bold text-brand-primary hover:underline flex items-center gap-1"
                        >
                            <Icon name="PlusIcon" size={16} /> Ajouter un pays
                        </button>
                    </div>

                    {/* Section 4: Réseaux Sociaux */}
                    <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-socials">
                        <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                            <Icon name="ShareIcon" size={24} className="text-info" />
                            Réseaux Sociaux
                        </h2>
                        <div className="space-y-4">
                            {socialLinks.map((link, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex gap-3 items-start mobile-flex-col">
                                        <select
                                            className="w-full md:w-1/4 px-4 py-2.5 bg-background border border-border rounded-lg focus:outline-none"
                                            value={link.platform}
                                            onChange={e => handleSocialChange(index, 'platform', e.target.value)}
                                        >
                                            <option value="Instagram">Instagram</option>
                                            <option value="TikTok">TikTok</option>
                                            <option value="Facebook">Facebook</option>
                                            <option value="YouTube">YouTube</option>
                                            <option value="LinkedIn">LinkedIn</option>
                                            <option value="X (Twitter)">X (Twitter)</option>
                                            <option value="Website">Site Web</option>
                                        </select>
                                        <input
                                            type="text"
                                            className="flex-1 px-4 py-2.5 bg-background border border-border rounded-lg focus:outline-none"
                                            placeholder="https://..."
                                            value={link.url}
                                            onChange={e => handleSocialChange(index, 'url', e.target.value)}
                                        />
                                        {['YouTube', 'Instagram', 'TikTok'].includes(link.platform) && (
                                            <button
                                                type="button"
                                                onClick={() => handleFetchSocialStats(index)}
                                                disabled={fetchingStats === index || !link.url}
                                                className="px-4 py-2.5 bg-brand-accent text-white rounded-lg font-medium hover:shadow-brand-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                                                title="Récupérer automatiquement les statistiques"
                                            >
                                                {fetchingStats === index ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                        <span className="hidden md:inline">Récupération...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Icon name="ArrowPathIcon" size={16} />
                                                        <span className="hidden md:inline">Analyser</span>
                                                    </>
                                                )}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleSocialRemove(index)}
                                            className="p-2.5 text-error hover:bg-error/10 rounded-lg transition-colors flex-shrink-0"
                                        >
                                            <Icon name="TrashIcon" size={20} />
                                        </button>
                                    </div>
                                    
                                    {/* Champ Nombre d'abonnés - CACHÉ (les données sont enregistrées en arrière-plan) */}
                                    {/* {['YouTube', 'Instagram', 'TikTok', 'Facebook'].includes(link.platform) && (
                                        <div className="ml-0 md:ml-[calc(25%+0.75rem)]">
                                            <label className="block text-sm font-medium text-text-secondary mb-1.5">
                                                👥 Nombre d'abonnés ({link.platform})
                                            </label>
                                            <input
                                                type="number"
                                                className="w-full md:w-64 px-4 py-2.5 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                                                placeholder="Ex: 150000"
                                                value={link.followers || ''}
                                                onChange={e => handleSocialChange(index, 'followers', parseInt(e.target.value) || 0)}
                                                min="0"
                                            />
                                            <p className="text-xs text-text-tertiary mt-1">
                                                Ce champ se remplit automatiquement en cliquant "Analyser" ou peut être saisi manuellement
                                            </p>
                                        </div>
                                    )} */}
                                    
                                    {/* Affichage des stats récupérées */}
                                    {socialStats[index] && (
                                        <div className={`ml-0 md:ml-[calc(25%+0.75rem)] px-4 py-3 rounded-lg ${
                                            socialStats[index].error 
                                                ? 'bg-error/10 border border-error/20' 
                                                : 'bg-success/10 border border-success/20'
                                        }`}>
                                            {socialStats[index].error ? (
                                                <p className="text-sm text-error flex items-center gap-2">
                                                    <Icon name="ExclamationTriangleIcon" size={16} />
                                                    {socialStats[index].error}
                                                </p>
                                            ) : (
                                                <div className="flex items-center gap-4 flex-wrap text-sm">
                                                    <span className="text-success font-bold flex items-center gap-1">
                                                        <Icon name="CheckCircleIcon" size={16} />
                                                        Récupéré avec succès
                                                    </span>
                                                    {socialStats[index].channelName && (
                                                        <span className="text-text-primary">
                                                             {socialStats[index].channelName}
                                                        </span>
                                                    )}
                                                    {socialStats[index].subscribers && (
                                                        <span className="text-text-primary font-bold">
                                                             {socialStats[index].subscribers.toLocaleString()}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={handleSocialAdd}
                                className="text-sm font-bold text-brand-primary hover:underline flex items-center gap-1"
                            >
                                <Icon name="PlusIcon" size={16} /> Ajouter un réseau
                            </button>
                        </div>
                    </div>

                    {/* Section 5: Vérification d'identité */}
                    <div className="bg-card border border-border rounded-xl p-8 shadow-warm-sm section-verification">
                        <h2 className="text-xl font-headline font-bold text-text-primary mb-6 flex items-center gap-2">
                            <Icon name="IdentificationIcon" size={24} className="text-warning" />
                            Vérification d'identité
                        </h2>

                        <div className="bg-muted/50 rounded-lg p-6 border border-border">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-white rounded-full shadow-sm">
                                    <Icon name="DocumentTextIcon" size={32} className="text-brand-primary" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-text-primary mb-1">Carte Nationale d'Identité / Passeport</h3>
                                    <p className="text-sm text-text-secondary mb-4 leading-relaxed">
                                        Pour valider votre compte et obtenir le badge "Vérifié", veuillez fournir une photo claire de votre pièce d'identité.
                                        Vos données sont sécurisées et ne seront utilisées qu'à des fins de vérification.
                                    </p>

                                    {verificationStatus !== 'verified' ? (
                                        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:bg-background transition-colors cursor-pointer relative">
                                            <input
                                                type="file"
                                                accept="image/*,application/pdf"
                                                onChange={(e) => handleFileChange(e, 'id')}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                            />
                                            <div className="flex flex-col items-center pointer-events-none">
                                                {idPreview ? (
                                                    <div className="w-full h-48 flex items-center justify-center p-2 relative z-10">
                                                        <AppImage src={idPreview} alt="ID Preview" className="max-h-full max-w-full object-contain rounded-md shadow-sm" />
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-md">
                                                            <span className="text-white font-medium bg-black/50 px-3 py-1 rounded-full text-xs">Changer</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <Icon name="ArrowUpTrayIcon" size={24} className="text-text-tertiary mb-2" />
                                                        <span className="text-sm font-medium text-text-primary">
                                                            {idFile ? idFile.name : "Cliquez pour uploader le document"}
                                                        </span>
                                                        <span className="text-xs text-text-tertiary mt-1">JPEG, PNG ou PDF (Max 5MB)</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-success font-medium">
                                            <Icon name="CheckBadgeIcon" size={20} />
                                            Document validé
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                        </>
                    )}

                    {/* Submit Bar */}
                    <div className="fixed bottom-0 left-0 right-0 p-4 bg-card border-t border-border z-40 shadow-lg">
                        <div className="max-w-5xl mx-auto flex items-center justify-between">
                            <p className="text-sm text-text-secondary hidden md:block">
                                Remplissez tous les champs marqués d'une étoile (*)
                            </p>
                            <div className="flex gap-4 w-full md:w-auto">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="flex-1 md:flex-none px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 md:flex-none px-8 py-3 bg-brand-accent text-white font-bold rounded-lg hover:shadow-brand-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {submitting ? 'Enregistrement...' : 'Enregistrer le Profil'}
                                    <Icon name="ArrowRightIcon" size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="h-20"></div> {/* Spacer for fixed bottom bar */}

                </form>
            </div>
        </div>
    );
}