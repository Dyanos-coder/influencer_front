import Icon from '@/components/ui/AppIcon';
import LocationPicker from './LocationPicker';

interface CampaignDetailsFormProps {
  details: {
    name: string;
    category: string;
    objective: string;
    targetAudience: string;
    description: string;
    deliverables: string;
    requirements: string;
    bannerImage: string;
    // Template-specific fields
    location?: string;
    locationCoordinates?: { lat: number; lng: number };
    eventDate?: string;
    eventTime?: string;
    productName?: string;
    launchDate?: string;
  };
  onDetailsChange: (field: string, value: any) => void;
  selectedTemplate?: string;
}

export default function CampaignDetailsForm({ details, onDetailsChange, selectedTemplate }: CampaignDetailsFormProps) {
  const objectivesMap: Record<string, string[]> = {
    'product-launch': [
      'Lancement de nouveau produit',
      'Génération de buzz',
      'Éducation du marché',
      'Précommandes et ventes initiales'
    ],
    'brand-awareness': [
      'Notoriété de marque',
      'Portée maximale',
      'Engagement communautaire',
      'Reconnaissance de marque'
    ],
    'event-promotion': [
      'Promotion d\'événement',
      'Vente de billets',
      'Participation maximale',
      'Couverture médiatique'
    ],
    'seasonal-campaign': [
      'Campagne saisonnière',
      'Ventes festives',
      'Promotion limitée',
      'Engagement saisonnier'
    ],
    'ugc-campaign': [
      'Contenu généré par utilisateurs',
      'Authenticité de marque',
      'Engagement communautaire',
      'Preuve sociale'
    ],
    'influencer-takeover': [
      'Prise de contrôle des réseaux sociaux',
      'Contenu authentique',
      'Engagement direct',
      'Croissance de followers'
    ]
  };

  const objectives = selectedTemplate && objectivesMap[selectedTemplate] 
    ? objectivesMap[selectedTemplate]
    : [
        'Notoriété de marque',
        'Lancement de produit',
        'Génération de leads',
        'Conversion de ventes',
        'Construction de communauté',
        'Promotion d\'événement',
      ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-secondary/10 rounded-lg flex items-center justify-center">
          <Icon name="DocumentTextIcon" size={20} variant="outline" className="text-brand-secondary" />
        </div>
        <div>
          <h3 className="text-lg font-headline font-bold text-text-primary">Détails de la Campagne</h3>
          <p className="text-sm text-text-secondary">Définissez les objectifs et exigences de votre campagne</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Nom de la Campagne *
          </label>
          <input
            type="text"
            value={details.name}
            onChange={(e) => onDetailsChange('name', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
            placeholder="Entrez le nom de la campagne"
          />
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Catégorie / Genre *
          </label>
          <select
            value={details.category}
            onChange={(e) => onDetailsChange('category', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          >
            <option value="">Sélectionner une catégorie</option>
            <option value="Mode">Mode</option>
            <option value="Technologie">Technologie</option>
            <option value="Beauté">Beauté</option>
            <option value="Gastronomie">Gastronomie</option>
            <option value="Sport">Sport</option>
            <option value="Business">Business</option>
            <option value="Voyage">Voyage</option>
            <option value="Lifestyle">Lifestyle</option>
            <option value="Éducation">Éducation</option>
            <option value="Santé & Bien-être">Santé & Bien-être</option>
            <option value="Finance">Finance</option>
            <option value="Gaming">Gaming</option>
            <option value="Automobile">Automobile</option>
            <option value="Immobilier">Immobilier</option>
            <option value="Art & Culture">Art & Culture</option>
            <option value="Musique">Musique</option>
            <option value="Divertissement">Divertissement</option>
            <option value="Écologie">Écologie</option>
            <option value="Entrepreneuriat">Entrepreneuriat</option>
            <option value="Autre">Autre</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Objectif de la Campagne *
          </label>
          <select
            value={details.objective}
            onChange={(e) => onDetailsChange('objective', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          >
            <option value="">Sélectionner un objectif</option>
            {objectives.map((obj) => (
              <option key={obj} value={obj}>
                {obj}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Public Cible *
          </label>
          <input
            type="text"
            value={details.targetAudience}
            onChange={(e) => onDetailsChange('targetAudience', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
            placeholder="ex: Jeunes professionnels de 25-35 ans à Cotonou"
          />
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Description de la Campagne *
          </label>
          <textarea
            value={details.description}
            onChange={(e) => onDetailsChange('description', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
            placeholder="Décrivez les objectifs et la vision de votre campagne"
            rows={4}
          />
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Image de Bannière *
          </label>
          <div className="space-y-3">
            {/* File Upload Area */}
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Convert to base64
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64String = reader.result as string;
                      onDetailsChange('bannerImage', base64String);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="hidden"
                id="banner-upload"
              />
              <label
                htmlFor="banner-upload"
                className="flex flex-col items-center justify-center w-full px-4 py-8 border-2 border-dashed border-border rounded-lg cursor-pointer bg-background hover:bg-muted transition-colors"
              >
                <Icon name="PhotoIcon" size={40} variant="outline" className="text-text-secondary mb-3" />
                <span className="text-sm font-body font-medium text-text-primary mb-1">
                  Cliquez pour télécharger une image
                </span>
                <span className="text-xs text-text-secondary">
                  PNG, JPG, JPEG jusqu'à 5MB
                </span>
              </label>
            </div>

            {/* Image Preview */}
            {details.bannerImage && (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border border-border">
                <img
                  src={details.bannerImage}
                  alt="Aperçu bannière"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => onDetailsChange('bannerImage', '')}
                  className="absolute top-2 right-2 p-2 bg-error text-white rounded-lg hover:bg-error/80 transition-colors"
                  type="button"
                >
                  <Icon name="TrashIcon" size={16} variant="solid" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Livrables *
          </label>
          <textarea
            value={details.deliverables}
            onChange={(e) => onDetailsChange('deliverables', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
            placeholder="ex: 3 posts Instagram, 2 Stories, 1 Reel"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Exigences Particulières
          </label>
          <textarea
            value={details.requirements}
            onChange={(e) => onDetailsChange('requirements', e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
            placeholder="Toute exigence ou directive spécifique"
            rows={3}
          />
        </div>

        {/* Template-specific fields */}
        {selectedTemplate === 'event-promotion' && (
          <>
            <div>
              <label className="block text-sm font-body font-medium text-text-primary mb-2">
                Lieu de l'Événement *
              </label>
              <LocationPicker
                value={details.location || ''}
                onChange={(location, coordinates) => {
                  onDetailsChange('location', location);
                  if (coordinates) {
                    onDetailsChange('locationCoordinates', coordinates);
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-body font-medium text-text-primary mb-2">
                Date de l'Événement *
              </label>
              <input
                type="date"
                value={details.eventDate || ''}
                onChange={(e) => onDetailsChange('eventDate', e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-body font-medium text-text-primary mb-2">
                Heure de l'Événement *
              </label>
              <input
                type="time"
                value={details.eventTime || ''}
                onChange={(e) => onDetailsChange('eventTime', e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
          </>
        )}

        {selectedTemplate === 'product-launch' && (
          <>
            <div>
              <label className="block text-sm font-body font-medium text-text-primary mb-2">
                Nom du Produit *
              </label>
              <input
                type="text"
                value={details.productName || ''}
                onChange={(e) => onDetailsChange('productName', e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                placeholder="ex: Nouveau Smartphone XYZ"
              />
            </div>
            <div>
              <label className="block text-sm font-body font-medium text-text-primary mb-2">
                Date de Lancement *
              </label>
              <input
                type="date"
                value={details.launchDate || ''}
                onChange={(e) => onDetailsChange('launchDate', e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}