'use client';

import { useState, useEffect, useRef } from 'react';
import Icon from '@/components/ui/AppIcon';

interface LocationPickerProps {
  value: string;
  onChange: (location: string, coordinates?: { lat: number; lng: number }) => void;
}

// Déclaration pour Leaflet
declare global {
  interface Window {
    L: any;
  }
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState(value);
  const [selectedLocation, setSelectedLocation] = useState<{
    name: string;
    address: string;
    coordinates: { lat: number; lng: number };
  } | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Lieux populaires prédéfinis
  const popularLocations = [
    { name: 'Palais des Congrès de Cotonou', display_name: 'Palais des Congrès, Boulevard de la Marina, Cotonou, Bénin', lat: '6.3654', lon: '2.4183' },
    { name: 'Stade de l\'Amitié Général Mathieu Kérékou', display_name: 'Stade de l\'Amitié, Avenue Jean-Paul II, Cotonou, Bénin', lat: '6.3833', lon: '2.4333' },
    { name: 'Place des Martyrs', display_name: 'Place des Martyrs, Cotonou, Bénin', lat: '6.3600', lon: '2.4350' },
    { name: 'Hôtel du Port', display_name: 'Hôtel du Port, Boulevard de la Marina, Cotonou, Bénin', lat: '6.3528', lon: '2.4347' },
    { name: 'Marché Dantokpa', display_name: 'Marché Dantokpa, Cotonou, Bénin', lat: '6.3572', lon: '2.4386' },
    { name: 'Plage de Fidjrossè', display_name: 'Plage de Fidjrossè, Cotonou, Bénin', lat: '6.3500', lon: '2.4000' },
    { name: 'Porto-Novo', display_name: 'Porto-Novo, Ouémé, Bénin', lat: '6.4969', lon: '2.6289' },
    { name: 'Parakou', display_name: 'Parakou, Borgou, Bénin', lat: '9.3371', lon: '2.6303' },
    { name: 'Abomey-Calavi', display_name: 'Abomey-Calavi, Atlantique, Bénin', lat: '6.4489', lon: '2.3553' },
    { name: 'Cotonou Centre-Ville', display_name: 'Centre-Ville, Cotonou, Littoral, Bénin', lat: '6.3703', lon: '2.3912' },
  ];

  // Charger Leaflet CSS et JS
  useEffect(() => {
    if (window.L) {
      setIsMapLoaded(true);
      return;
    }

    // Charger CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Charger JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => {
      setIsMapLoaded(true);
    };
    document.head.appendChild(script);
  }, []);

  // Initialiser la carte
  useEffect(() => {
    if (!isMapLoaded || !mapRef.current || map) return;

    const defaultCenter: [number, number] = [6.3654, 2.4183]; // Cotonou, Bénin
    
    const leafletMap = window.L.map(mapRef.current).setView(defaultCenter, 13);

    // Ajouter la couche OpenStreetMap
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(leafletMap);

    // Créer un marqueur personnalisé
    const customIcon = window.L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: #FF6B35; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
               <div style="transform: rotate(45deg); color: white; font-size: 16px;">📍</div>
             </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });

    let currentMarker: any = null;

    // Click sur la carte pour placer le marker
    leafletMap.on('click', async (e: any) => {
      const { lat, lng } = e.latlng;
      
      // Supprimer l'ancien marqueur s'il existe
      if (currentMarker) {
        leafletMap.removeLayer(currentMarker);
      }

      // Créer un nouveau marqueur
      currentMarker = window.L.marker([lat, lng], { 
        icon: customIcon,
        draggable: true 
      }).addTo(leafletMap);

      // Géocodage inverse avec Nominatim
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=fr`
        );
        const data = await response.json();
        
        const locationData = {
          name: data.name || data.display_name.split(',')[0],
          address: data.display_name,
          coordinates: { lat, lng }
        };
        
        setSelectedLocation(locationData);
        setSearchQuery(locationData.name);
        onChange(locationData.address, locationData.coordinates);
      } catch (error) {
        console.error('Erreur géocodage:', error);
        const locationData = {
          name: `Position (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          address: `Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`,
          coordinates: { lat, lng }
        };
        setSelectedLocation(locationData);
        setSearchQuery(locationData.name);
        onChange(locationData.address, locationData.coordinates);
      }

      setMarker(currentMarker);

      // Drag du marker
      currentMarker.on('dragend', async (dragEvent: any) => {
        const position = dragEvent.target.getLatLng();
        const { lat, lng } = position;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=fr`
          );
          const data = await response.json();
          
          const locationData = {
            name: data.name || data.display_name.split(',')[0],
            address: data.display_name,
            coordinates: { lat, lng }
          };
          
          setSelectedLocation(locationData);
          setSearchQuery(locationData.name);
          onChange(locationData.address, locationData.coordinates);
        } catch (error) {
          console.error('Erreur géocodage:', error);
        }
      });
    });

    setMap(leafletMap);
  }, [isMapLoaded, map]);

  // Recherche de lieux avec autocomplétion en temps réel
  const handleSearch = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    
    try {
      // Utiliser l'API Photon pour une meilleure autocomplétion (similaire à Google)
      const response = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10&lang=fr&bbox=0.77,6.04,3.85,12.42`,
        {
          method: 'GET'
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        console.log('Résultats Photon:', data);
        
        // Formater les résultats pour correspondre au format Nominatim
        const formattedResults = data.features.map((feature: any) => ({
          name: feature.properties.name || feature.properties.street || feature.properties.city,
          display_name: [
            feature.properties.name,
            feature.properties.street,
            feature.properties.city,
            feature.properties.state,
            feature.properties.country
          ].filter(Boolean).join(', '),
          lat: feature.geometry.coordinates[1].toString(),
          lon: feature.geometry.coordinates[0].toString(),
          type: feature.properties.type,
          osm_type: feature.properties.osm_type
        }));
        
        setSearchResults(formattedResults);
        setShowResults(formattedResults.length > 0);
      } else {
        // Fallback sur Nominatim
        const nominatimResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=bj&limit=10&accept-language=fr`,
          {
            headers: {
              'User-Agent': 'InfluencerApp/1.0'
            }
          }
        );
        
        if (nominatimResponse.ok) {
          const nominatimData = await nominatimResponse.json();
          setSearchResults(nominatimData);
          setShowResults(nominatimData.length > 0);
        }
      }
    } catch (error) {
      console.error('Erreur recherche:', error);
      
      // Fallback sur les lieux populaires locaux
      const localResults = popularLocations.filter(loc =>
        loc.name.toLowerCase().includes(query.toLowerCase()) ||
        loc.display_name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(localResults);
      setShowResults(localResults.length > 0);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounce pour la recherche en temps réel
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    // Ne pas rechercher si c'est le lieu déjà sélectionné
    if (selectedLocation && searchQuery === selectedLocation.name) {
      return;
    }

    const timer = setTimeout(() => {
      handleSearch(searchQuery);
    }, 300); // Réduit à 300ms pour une réponse plus rapide

    return () => clearTimeout(timer);
  }, [searchQuery, selectedLocation]);

  const handleSelectSearchResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    const locationData = {
      name: result.name || result.display_name.split(',')[0],
      address: result.display_name,
      coordinates: { lat, lng }
    };

    setSelectedLocation(locationData);
    setSearchQuery(locationData.name);
    onChange(locationData.address, locationData.coordinates);
    setShowResults(false);

    // Centrer la carte et placer le marker
    if (map) {
      map.setView([lat, lng], 15);
      
      // Supprimer l'ancien marqueur
      if (marker) {
        map.removeLayer(marker);
      }

      // Créer un nouveau marqueur
      const customIcon = window.L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: #FF6B35; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
                 <div style="transform: rotate(45deg); color: white; font-size: 16px;">📍</div>
               </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      });

      const newMarker = window.L.marker([lat, lng], { 
        icon: customIcon,
        draggable: true 
      }).addTo(map);

      // Drag handler
      newMarker.on('dragend', async (dragEvent: any) => {
        const position = dragEvent.target.getLatLng();
        const { lat: newLat, lng: newLng } = position;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLng}&accept-language=fr`
          );
          const data = await response.json();
          
          const updatedLocationData = {
            name: data.name || data.display_name.split(',')[0],
            address: data.display_name,
            coordinates: { lat: newLat, lng: newLng }
          };
          
          setSelectedLocation(updatedLocationData);
          setSearchQuery(updatedLocationData.name);
          onChange(updatedLocationData.address, updatedLocationData.coordinates);
        } catch (error) {
          console.error('Erreur géocodage:', error);
        }
      });

      setMarker(newMarker);
    }
  };

  const handleClearLocation = () => {
    setSearchQuery('');
    setSelectedLocation(null);
    onChange('');
    setSearchResults([]);
    setShowResults(false);
    if (marker && map) {
      map.removeLayer(marker);
      setMarker(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary z-10">
          <Icon name="MagnifyingGlassIcon" size={20} variant="outline" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (!e.target.value) {
              setShowResults(false);
            }
          }}
          onFocus={() => {
            if (searchResults.length > 0) {
              setShowResults(true);
            }
          }}
          className="w-full pl-12 pr-12 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          placeholder="Rechercher une adresse, un lieu..."
        />
        {isSearching && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        {searchQuery && !isSearching && (
          <button
            onClick={handleClearLocation}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary z-10"
          >
            <Icon name="XMarkIcon" size={18} variant="outline" />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && searchResults.length > 0 && (
        <div className="relative z-50">
          <div className="absolute top-0 left-0 right-0 bg-card border border-border rounded-lg shadow-elevation-lg max-h-80 overflow-y-auto">
            <div className="p-2">
              <div className="text-xs font-body font-medium text-text-secondary px-3 py-2 flex items-center justify-between">
                <span>Résultats de recherche</span>
                <span className="text-brand-accent">{searchResults.length} lieu{searchResults.length > 1 ? 'x' : ''}</span>
              </div>
              {searchResults.map((result, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectSearchResult(result)}
                  className="w-full flex items-start gap-3 px-3 py-2.5 hover:bg-background rounded-lg transition-colors text-left"
                >
                  <div className="w-8 h-8 bg-brand-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon name="MapPinIcon" size={16} variant="solid" className="text-brand-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-body font-medium text-text-primary">
                      {result.name || result.display_name.split(',')[0]}
                    </div>
                    <div className="text-xs text-text-secondary mt-0.5 line-clamp-2">
                      {result.display_name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-[-1]" 
            onClick={() => setShowResults(false)}
          ></div>
        </div>
      )}

      {/* No results message */}
      {showResults && searchResults.length === 0 && !isSearching && searchQuery.length >= 2 && (
        <div className="relative z-50">
          <div className="absolute top-0 left-0 right-0 bg-card border border-border rounded-lg shadow-elevation-lg">
            <div className="p-4 text-center">
              <Icon name="MapPinIcon" size={32} variant="outline" className="text-text-tertiary mx-auto mb-2 opacity-50" />
              <p className="text-sm text-text-secondary">Aucun lieu trouvé pour "{searchQuery}"</p>
              <p className="text-xs text-text-tertiary mt-1">Essayez un autre terme ou cliquez sur la carte</p>
            </div>
          </div>
          <div 
            className="fixed inset-0 z-[-1]" 
            onClick={() => setShowResults(false)}
          ></div>
        </div>
      )}

      {/* Map Container */}
      <div className="relative rounded-lg overflow-hidden border border-border bg-muted z-0">
        <div 
          ref={mapRef} 
          className="w-full h-96"
          style={{ minHeight: '384px' }}
        >
          {!isMapLoaded && (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-primary/5 to-brand-accent/5">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-text-secondary">Chargement de la carte...</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Map Instructions Overlay */}
        {isMapLoaded && !selectedLocation && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-card/95 backdrop-blur-sm border border-border rounded-lg px-4 py-2 shadow-elevation-lg z-[5]">
            <div className="flex items-center gap-2 text-xs text-text-primary">
              <Icon name="InformationCircleIcon" size={16} variant="solid" className="text-brand-accent" />
              <span className="font-medium">Cliquez sur la carte ou recherchez un lieu</span>
            </div>
          </div>
        )}
      </div>

      {/* Selected Location Display */}
      {selectedLocation && (
        <div className="flex items-start gap-3 p-4 bg-brand-accent/5 border border-brand-accent/20 rounded-lg">
          <div className="w-10 h-10 bg-brand-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon name="MapPinIcon" size={20} variant="solid" className="text-brand-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-body font-bold text-text-primary">
              {selectedLocation.name}
            </div>
            <div className="text-xs text-text-secondary mt-1">
              {selectedLocation.address}
            </div>
            <div className="flex items-center gap-3 mt-2 text-xs text-text-tertiary">
              <div className="flex items-center gap-1">
                <Icon name="MapIcon" size={12} variant="outline" />
                <span>Lat: {selectedLocation.coordinates.lat.toFixed(6)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Icon name="MapIcon" size={12} variant="outline" />
                <span>Lng: {selectedLocation.coordinates.lng.toFixed(6)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleClearLocation}
            className="p-2 text-text-secondary hover:text-error hover:bg-error/10 rounded-lg transition-colors flex-shrink-0"
          >
            <Icon name="TrashIcon" size={18} variant="outline" />
          </button>
        </div>
      )}

      {/* Tips */}
      <div className="flex items-start gap-2 p-3 bg-info/5 border border-info/20 rounded-lg">
        <Icon name="LightBulbIcon" size={16} variant="solid" className="text-info flex-shrink-0 mt-0.5" />
        <div className="text-xs text-text-secondary">
          <span className="font-medium text-info">Astuce:</span> Vous pouvez déplacer le marqueur en le faisant glisser sur la carte
        </div>
      </div>
    </div>
  );
}