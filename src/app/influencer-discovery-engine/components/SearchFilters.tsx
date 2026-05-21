'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface SearchFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export interface FilterState {
  searchQuery: string;
  niches: string[];
  audienceSize: string[];
  engagementRate: string[];
  location: string[];
  language: string[];
  priceRange: string[];
  verificationStatus: string[];
}

const SearchFilters = ({ onFilterChange }: SearchFiltersProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [locationSearch, setLocationSearch] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    niches: [],
    audienceSize: [],
    engagementRate: [],
    location: [],
    language: [],
    priceRange: [],
    verificationStatus: [],
  });

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    niche: true,
    audience: false,
    engagement: false,
    location: false,
    language: false,
    price: false,
    verification: false,
  });

  const filterCategories = {
    niche: [
      { id: 'fashion', label: 'Mode & Style', count: 234 },
      { id: 'beauty', label: 'Beauté & Cosmétiques', count: 189 },
      { id: 'food', label: 'Cuisine & Gastronomie', count: 156 },
      { id: 'tech', label: 'Technologie', count: 98 },
      { id: 'lifestyle', label: 'Style de Vie', count: 267 },
      { id: 'fitness', label: 'Fitness & Santé', count: 143 },
      { id: 'travel', label: 'Voyage & Tourisme', count: 112 },
      { id: 'business', label: 'Business & Entrepreneuriat', count: 87 },
    ],
    audienceSize: [
      { id: 'nano', label: '500 - 5K abonnés', count: 456 },
      { id: 'micro', label: '5K - 50K abonnés', count: 289 },
      { id: 'mid', label: '50K - 100K abonnés', count: 78 },
      { id: 'macro', label: '100K+ abonnés', count: 34 },
    ],
    location: [
      { id: 'afghanistan', label: 'Afghanistan' },
      { id: 'afrique-du-sud', label: 'Afrique du Sud' },
      { id: 'albanie', label: 'Albanie' },
      { id: 'algerie', label: 'Algérie' },
      { id: 'allemagne', label: 'Allemagne' },
      { id: 'andorre', label: 'Andorre' },
      { id: 'angola', label: 'Angola' },
      { id: 'antigua-et-barbuda', label: 'Antigua-et-Barbuda' },
      { id: 'arabie-saoudite', label: 'Arabie saoudite' },
      { id: 'argentine', label: 'Argentine' },
      { id: 'armenie', label: 'Arménie' },
      { id: 'australie', label: 'Australie' },
      { id: 'autriche', label: 'Autriche' },
      { id: 'azerbaidjan', label: 'Azerbaïdjan' },
      { id: 'bahamas', label: 'Bahamas' },
      { id: 'bahrein', label: 'Bahreïn' },
      { id: 'bangladesh', label: 'Bangladesh' },
      { id: 'barbade', label: 'Barbade' },
      { id: 'belgique', label: 'Belgique' },
      { id: 'belize', label: 'Belize' },
      { id: 'benin', label: 'Bénin' },
      { id: 'bhoutan', label: 'Bhoutan' },
      { id: 'bielorussie', label: 'Biélorussie' },
      { id: 'birmanie', label: 'Birmanie' },
      { id: 'bolivie', label: 'Bolivie' },
      { id: 'bosnie-herzegovine', label: 'Bosnie-Herzégovine' },
      { id: 'botswana', label: 'Botswana' },
      { id: 'bresil', label: 'Brésil' },
      { id: 'brunei', label: 'Brunei' },
      { id: 'bulgarie', label: 'Bulgarie' },
      { id: 'burkina-faso', label: 'Burkina Faso' },
      { id: 'burundi', label: 'Burundi' },
      { id: 'cambodge', label: 'Cambodge' },
      { id: 'cameroun', label: 'Cameroun' },
      { id: 'canada', label: 'Canada' },
      { id: 'cap-vert', label: 'Cap-Vert' },
      { id: 'centrafrique', label: 'Centrafrique' },
      { id: 'chili', label: 'Chili' },
      { id: 'chine', label: 'Chine' },
      { id: 'chypre', label: 'Chypre' },
      { id: 'colombie', label: 'Colombie' },
      { id: 'comores', label: 'Comores' },
      { id: 'congo-brazzaville', label: 'Congo-Brazzaville' },
      { id: 'congo-kinshasa', label: 'Congo-Kinshasa' },
      { id: 'coree-du-nord', label: 'Corée du Nord' },
      { id: 'coree-du-sud', label: 'Corée du Sud' },
      { id: 'costa-rica', label: 'Costa Rica' },
      { id: 'cote-ivoire', label: "Côte d'Ivoire" },
      { id: 'croatie', label: 'Croatie' },
      { id: 'cuba', label: 'Cuba' },
      { id: 'danemark', label: 'Danemark' },
      { id: 'djibouti', label: 'Djibouti' },
      { id: 'dominique', label: 'Dominique' },
      { id: 'egypte', label: 'Égypte' },
      { id: 'emirats-arabes-unis', label: 'Émirats arabes unis' },
      { id: 'equateur', label: 'Équateur' },
      { id: 'erythree', label: 'Érythrée' },
      { id: 'espagne', label: 'Espagne' },
      { id: 'estonie', label: 'Estonie' },
      { id: 'etats-unis', label: 'États-Unis' },
      { id: 'ethiopie', label: 'Éthiopie' },
      { id: 'fidji', label: 'Fidji' },
      { id: 'finlande', label: 'Finlande' },
      { id: 'france', label: 'France' },
      { id: 'gabon', label: 'Gabon' },
      { id: 'gambie', label: 'Gambie' },
      { id: 'georgie', label: 'Géorgie' },
      { id: 'ghana', label: 'Ghana' },
      { id: 'grece', label: 'Grèce' },
      { id: 'grenade', label: 'Grenade' },
      { id: 'guatemala', label: 'Guatemala' },
      { id: 'guinee', label: 'Guinée' },
      { id: 'guinee-bissau', label: 'Guinée-Bissau' },
      { id: 'guinee-equatoriale', label: 'Guinée équatoriale' },
      { id: 'guyana', label: 'Guyana' },
      { id: 'haiti', label: 'Haïti' },
      { id: 'honduras', label: 'Honduras' },
      { id: 'hongrie', label: 'Hongrie' },
      { id: 'inde', label: 'Inde' },
      { id: 'indonesie', label: 'Indonésie' },
      { id: 'irak', label: 'Irak' },
      { id: 'iran', label: 'Iran' },
      { id: 'irlande', label: 'Irlande' },
      { id: 'islande', label: 'Islande' },
      { id: 'israel', label: 'Israël' },
      { id: 'italie', label: 'Italie' },
      { id: 'jamaique', label: 'Jamaïque' },
      { id: 'japon', label: 'Japon' },
      { id: 'jordanie', label: 'Jordanie' },
      { id: 'kazakhstan', label: 'Kazakhstan' },
      { id: 'kenya', label: 'Kenya' },
      { id: 'kirghizistan', label: 'Kirghizistan' },
      { id: 'kiribati', label: 'Kiribati' },
      { id: 'koweit', label: 'Koweït' },
      { id: 'laos', label: 'Laos' },
      { id: 'lesotho', label: 'Lesotho' },
      { id: 'lettonie', label: 'Lettonie' },
      { id: 'liban', label: 'Liban' },
      { id: 'liberia', label: 'Liberia' },
      { id: 'libye', label: 'Libye' },
      { id: 'liechtenstein', label: 'Liechtenstein' },
      { id: 'lituanie', label: 'Lituanie' },
      { id: 'luxembourg', label: 'Luxembourg' },
      { id: 'macedoine-du-nord', label: 'Macédoine du Nord' },
      { id: 'madagascar', label: 'Madagascar' },
      { id: 'malaisie', label: 'Malaisie' },
      { id: 'malawi', label: 'Malawi' },
      { id: 'maldives', label: 'Maldives' },
      { id: 'mali', label: 'Mali' },
      { id: 'malte', label: 'Malte' },
      { id: 'maroc', label: 'Maroc' },
      { id: 'marshall', label: 'Marshall' },
      { id: 'maurice', label: 'Maurice' },
      { id: 'mauritanie', label: 'Mauritanie' },
      { id: 'mexique', label: 'Mexique' },
      { id: 'micronesie', label: 'Micronésie' },
      { id: 'moldavie', label: 'Moldavie' },
      { id: 'monaco', label: 'Monaco' },
      { id: 'mongolie', label: 'Mongolie' },
      { id: 'montenegro', label: 'Monténégro' },
      { id: 'mozambique', label: 'Mozambique' },
      { id: 'namibie', label: 'Namibie' },
      { id: 'nauru', label: 'Nauru' },
      { id: 'nepal', label: 'Népal' },
      { id: 'nicaragua', label: 'Nicaragua' },
      { id: 'niger', label: 'Niger' },
      { id: 'nigeria', label: 'Nigeria' },
      { id: 'norvege', label: 'Norvège' },
      { id: 'nouvelle-zelande', label: 'Nouvelle-Zélande' },
      { id: 'oman', label: 'Oman' },
      { id: 'ouganda', label: 'Ouganda' },
      { id: 'ouzbekistan', label: 'Ouzbékistan' },
      { id: 'pakistan', label: 'Pakistan' },
      { id: 'palaos', label: 'Palaos' },
      { id: 'panama', label: 'Panama' },
      { id: 'papouasie-nouvelle-guinee', label: 'Papouasie-Nouvelle-Guinée' },
      { id: 'paraguay', label: 'Paraguay' },
      { id: 'pays-bas', label: 'Pays-Bas' },
      { id: 'perou', label: 'Pérou' },
      { id: 'philippines', label: 'Philippines' },
      { id: 'pologne', label: 'Pologne' },
      { id: 'portugal', label: 'Portugal' },
      { id: 'qatar', label: 'Qatar' },
      { id: 'republique-dominicaine', label: 'République dominicaine' },
      { id: 'republique-tcheque', label: 'République tchèque' },
      { id: 'roumanie', label: 'Roumanie' },
      { id: 'royaume-uni', label: 'Royaume-Uni' },
      { id: 'russie', label: 'Russie' },
      { id: 'rwanda', label: 'Rwanda' },
      { id: 'saint-christophe-et-nieves', label: 'Saint-Christophe-et-Niévès' },
      { id: 'sainte-lucie', label: 'Sainte-Lucie' },
      { id: 'saint-marin', label: 'Saint-Marin' },
      { id: 'saint-vincent-et-les-grenadines', label: 'Saint-Vincent-et-les-Grenadines' },
      { id: 'salomon', label: 'Salomon' },
      { id: 'salvador', label: 'Salvador' },
      { id: 'samoa', label: 'Samoa' },
      { id: 'sao-tome-et-principe', label: 'São Tomé-et-Principe' },
      { id: 'senegal', label: 'Sénégal' },
      { id: 'serbie', label: 'Serbie' },
      { id: 'seychelles', label: 'Seychelles' },
      { id: 'sierra-leone', label: 'Sierra Leone' },
      { id: 'singapour', label: 'Singapour' },
      { id: 'slovaquie', label: 'Slovaquie' },
      { id: 'slovenie', label: 'Slovénie' },
      { id: 'somalie', label: 'Somalie' },
      { id: 'soudan', label: 'Soudan' },
      { id: 'soudan-du-sud', label: 'Soudan du Sud' },
      { id: 'sri-lanka', label: 'Sri Lanka' },
      { id: 'suede', label: 'Suède' },
      { id: 'suisse', label: 'Suisse' },
      { id: 'suriname', label: 'Suriname' },
      { id: 'swaziland', label: 'Swaziland' },
      { id: 'syrie', label: 'Syrie' },
      { id: 'tadjikistan', label: 'Tadjikistan' },
      { id: 'tanzanie', label: 'Tanzanie' },
      { id: 'tchad', label: 'Tchad' },
      { id: 'thailande', label: 'Thaïlande' },
      { id: 'timor-oriental', label: 'Timor oriental' },
      { id: 'togo', label: 'Togo' },
      { id: 'tonga', label: 'Tonga' },
      { id: 'trinite-et-tobago', label: 'Trinité-et-Tobago' },
      { id: 'tunisie', label: 'Tunisie' },
      { id: 'turkmenistan', label: 'Turkménistan' },
      { id: 'turquie', label: 'Turquie' },
      { id: 'tuvalu', label: 'Tuvalu' },
      { id: 'ukraine', label: 'Ukraine' },
      { id: 'uruguay', label: 'Uruguay' },
      { id: 'vanuatu', label: 'Vanuatu' },
      { id: 'vatican', label: 'Vatican' },
      { id: 'venezuela', label: 'Venezuela' },
      { id: 'vietnam', label: 'Vietnam' },
      { id: 'yemen', label: 'Yémen' },
      { id: 'zambie', label: 'Zambie' },
      { id: 'zimbabwe', label: 'Zimbabwe' },
    ],
    language: [
      { id: 'french', label: 'Français', count: 789 },
      { id: 'fon', label: 'Fon', count: 234 },
      { id: 'yoruba', label: 'Yoruba', count: 156 },
      { id: 'english', label: 'Anglais', count: 98 },
    ],
    priceRange: [
      { id: 'budget', label: '50 - 200 XOF', count: 345 },
      { id: 'mid', label: '200 - 500 XOF', count: 234 },
      { id: 'premium', label: '500 - 1000 XOF', count: 123 },
      { id: 'luxury', label: '1000+ XOF', count: 45 },
    ],
  };

  const handleCheckboxChange = (category: keyof FilterState, value: string) => {
    const currentValues = filters[category] as string[];
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];

    const newFilters = { ...filters, [category]: newValues };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSearchChange = (value: string) => {
    const newFilters = { ...filters, searchQuery: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const clearAllFilters = () => {
    const clearedFilters: FilterState = {
      searchQuery: '',
      niches: [],
      audienceSize: [],
      engagementRate: [],
      location: [],
      language: [],
      priceRange: [],
      verificationStatus: [],
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const getActiveFilterCount = () => {
    return (
      filters.niches.length +
      filters.audienceSize.length +
      filters.location.length +
      filters.language.length +
      filters.priceRange.length
    );
  };

  const renderFilterSection = (
    title: string,
    sectionKey: string,
    filterKey: keyof FilterState,
    options: FilterOption[],
    showSearch: boolean = false
  ) => {
    // Filter options based on search if it's the location section
    const filteredOptions = showSearch && sectionKey === 'location'
      ? options.filter(option => 
          option.label.toLowerCase().includes(locationSearch.toLowerCase())
        )
      : options;

    return (
      <div className="border-b border-border pb-4">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center justify-between py-3 text-left hover:text-primary transition-colors"
        >
          <span className="font-body font-semibold text-text-primary">{title}</span>
          <Icon
            name="ChevronDownIcon"
            size={20}
            variant="outline"
            className={`transform transition-transform ${expandedSections[sectionKey] ? 'rotate-180' : ''}`}
          />
        </button>
        {expandedSections[sectionKey] && (
          <div className="space-y-2 mt-2">
            {showSearch && sectionKey === 'location' && (
              <div className="mb-3 relative">
                <Icon
                  name="MagnifyingGlassIcon"
                  size={16}
                  variant="outline"
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Rechercher un pays..."
                  className="w-full pl-9 pr-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
            )}
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredOptions.map((option) => (
                <label key={option.id} className="flex items-center space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={(filters[filterKey] as string[]).includes(option.id)}
                    onChange={() => handleCheckboxChange(filterKey, option.id)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="flex-1 text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                    {option.label}
                  </span>
                </label>
              ))}
              {filteredOptions.length === 0 && showSearch && sectionKey === 'location' && (
                <p className="text-sm text-text-secondary text-center py-2">Aucun pays trouvé</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-card rounded-lg shadow-md">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-headline font-bold text-text-primary">Filtres de Recherche</h2>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="lg:hidden p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <Icon name={isExpanded ? 'XMarkIcon' : 'AdjustmentsHorizontalIcon'} size={20} variant="outline" />
          </button>
        </div>

        <div className="relative">
          <Icon
            name="MagnifyingGlassIcon"
            size={20}
            variant="outline"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary"
          />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Rechercher par nom, niche, ou mot-clé..."
            className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>

        {getActiveFilterCount() > 0 && (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-text-secondary">
              {getActiveFilterCount()} filtre(s) actif(s)
            </span>
            <button
              onClick={clearAllFilters}
              className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Effacer tout
            </button>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="p-6 space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto">
          {renderFilterSection('Niche', 'niche', 'niches', filterCategories.niche)}
          {renderFilterSection('Taille Audience', 'audience', 'audienceSize', filterCategories.audienceSize)}
          {renderFilterSection('Pays', 'location', 'location', filterCategories.location, true)}
          {renderFilterSection('Langue', 'language', 'language', filterCategories.language)}
          {renderFilterSection('Fourchette Prix', 'price', 'priceRange', filterCategories.priceRange)}
        </div>
      )}
    </div>
  );
};

export default SearchFilters;