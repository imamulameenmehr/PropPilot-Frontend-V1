'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Search, SkipForward, ArrowRight, Loader2, Map, Navigation, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

interface AddressSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
  types: string[];
}

interface PropertyCreationWizardProps {
  onAddressSelected: (addressData: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    latitude: number;
    longitude: number;
    placeId: string;
  }) => void;
  onSkip: () => void;
}

export default function PropertyCreationWizard({ onAddressSelected, onSkip }: PropertyCreationWizardProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressSuggestion | null>(null);
  const [isProcessingAddress, setIsProcessingAddress] = useState(false);
  const [mapCoordinates, setMapCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  // Load Google Maps script
  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setMapLoaded(true);
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&loading=async`;
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      script.onerror = () => {
        console.error('Failed to load Google Maps');
        toast({
          title: 'Maps Error',
          description: 'Failed to load Google Maps. You can still search for addresses.',
          variant: 'destructive',
        });
      };
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, [toast]);

  // Initialize map when loaded and shown
  useEffect(() => {
    if (mapLoaded && showMap && mapRef.current && !mapInstanceRef.current) {
      const map = new google.maps.Map(mapRef.current, {
        center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
      mapInstanceRef.current = map;

      // Add click listener for manual pin placement
      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          placeMarker(e.latLng);
          reverseGeocode(e.latLng);
        }
      });
    }
  }, [mapLoaded, showMap]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        searchAddresses(searchQuery);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const placeMarker = (position: google.maps.LatLng) => {
    if (markerRef.current) {
      markerRef.current.setMap(null);
    }

    markerRef.current = new google.maps.Marker({
      position,
      map: mapInstanceRef.current,
      draggable: true,
      title: 'Selected Location',
      animation: google.maps.Animation.DROP,
    });

    if (markerRef.current) {
      markerRef.current.addListener('dragend', () => {
        const newPosition = markerRef.current?.getPosition();
        if (newPosition) {
          reverseGeocode(newPosition);
        }
      });
    }

    setMapCoordinates({ lat: position.lat(), lng: position.lng() });
  };

  const reverseGeocode = async (position: google.maps.LatLng) => {
    try {
      const geocoder = new google.maps.Geocoder();
      const result = await geocoder.geocode({ location: position });
      
      if (result.results[0]) {
        const addressComponents = result.results[0].address_components;
        const addressData = parseAddressComponents(addressComponents);
        
        // Update search query with the reverse geocoded address
        setSearchQuery(result.results[0].formatted_address);
        
        // Create a suggestion object
        const suggestion: AddressSuggestion = {
          placeId: result.results[0].place_id,
          description: result.results[0].formatted_address,
          mainText: addressData.street || result.results[0].formatted_address.split(',')[0],
          secondaryText: `${addressData.city}, ${addressData.state} ${addressData.postalCode}`,
          types: result.results[0].types
        };
        
        setSelectedAddress(suggestion);
      }
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      toast({
        title: 'Geocoding Error',
        description: 'Failed to get address for this location.',
        variant: 'destructive',
      });
    }
  };

  const parseAddressComponents = (components: google.maps.GeocoderAddressComponent[]) => {
    const addressData: any = {};
    
    components.forEach(component => {
      const types = component.types;
      if (types.includes('street_number')) addressData.streetNumber = component.long_name;
      else if (types.includes('route')) addressData.street = component.long_name;
      else if (types.includes('locality')) addressData.city = component.long_name;
      else if (types.includes('administrative_area_level_1')) addressData.state = component.short_name;
      else if (types.includes('postal_code')) addressData.postalCode = component.long_name;
      else if (types.includes('country')) addressData.country = component.long_name;
    });
    
    // Combine street number and route
    if (addressData.streetNumber && addressData.street) {
      addressData.street = `${addressData.streetNumber} ${addressData.street}`;
    }
    
    return addressData;
  };

  const searchAddresses = async (query: string) => {
    try {
      // Validate query length to prevent 431 errors
      if (query.length > 200) {
        console.warn('Search query too long, truncating:', query.substring(0, 100) + '...');
        query = query.substring(0, 200);
      }
      
      // Only allow alphanumeric, spaces, and common punctuation
      const cleanQuery = query.replace(/[^\w\s\-.,()]/g, '').trim();
      
      if (cleanQuery.length < 3) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      setIsLoading(true);
      
      const response = await fetchWithAuth(`/api/addresses/suggest?input=${encodeURIComponent(cleanQuery)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch address suggestions: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle different response formats
      const suggestions = data.suggestions || data.data || [];
      setSuggestions(suggestions);
      setShowSuggestions(suggestions.length > 0);
    } catch (error) {
      console.error('Error searching addresses:', error);
      toast({
        title: 'Error',
        description: 'Failed to search addresses. Please try again.',
        variant: 'destructive',
      });
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddressSelect = async (suggestion: AddressSuggestion) => {
    setSelectedAddress(suggestion);
    setShowSuggestions(false);
    setIsProcessingAddress(true);

    try {
      // Extract country from address (last part after last comma)
      const addressParts = suggestion.description.split(',');
      let country = addressParts[addressParts.length - 1]?.trim() || 'USA';
      
      // Handle common country formats
      if (country.includes('USA') || country.includes('United States')) {
        country = 'USA';
      } else if (country.includes('Canada') || country.includes('CA')) {
        country = 'Canada';
      } else if (country.includes('UK') || country.includes('United Kingdom')) {
        country = 'UK';
      }
      // For other countries, use the extracted part as-is
      
      // Get detailed place information
      const response = await fetchWithAuth('/api/addresses/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          placeId: suggestion.placeId,
          address: suggestion.description,
          country: country,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get address details');
      }

      const addressData = await response.json();
      
      // Extract address components
      const components = addressData.components || {};
      const coordinates = addressData.coordinates;
      
      // Update map to show selected location
      if (mapInstanceRef.current && coordinates?.lat && coordinates?.lng) {
        const position = {
          lat: coordinates.lat,
          lng: coordinates.lng
        };
        
        mapInstanceRef.current.setCenter(position);
        mapInstanceRef.current.setZoom(16);
        placeMarker(new google.maps.LatLng(position.lat, position.lng));
        
        setMapCoordinates(position);
        setShowMap(true);
      }
      
      const formattedAddress = {
        address: suggestion.description,
        city: components.city || components.locality || '',
        state: components.state || components.administrative_area_level_1 || '',
        postalCode: components.postalCode || components.postal_code || '',
        country: components.country || 'US',
        latitude: coordinates?.lat || 0,
        longitude: coordinates?.lng || 0,
        placeId: suggestion.placeId,
      };

      onAddressSelected(formattedAddress);
    } catch (error) {
      console.error('Error processing address:', error);
      toast({
        title: 'Error',
        description: 'Failed to process address. Please try again or fill manually.',
        variant: 'destructive',
      });
      setIsProcessingAddress(false);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <MapPin className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Find Your Property Location
          </CardTitle>
          <CardDescription className="text-gray-600">
            Search for an address or click on the map to pin the exact location. We'll use Google Maps to find the exact coordinates and pre-fill your property details.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Address Search */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Enter property address (e.g., 123 Main St, New York, NY)"
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  // Limit input length to prevent issues
                  if (value.length <= 200) {
                    setSearchQuery(value);
                  }
                }}
                className="pl-10 pr-4 py-3 text-lg border-2 focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading}
              />
            </div>
            
            {isLoading && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
              </div>
            )}
          </div>

          {/* Address Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="border rounded-lg shadow-sm max-h-60 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <button
                  key={suggestion.placeId}
                  onClick={() => handleAddressSelect(suggestion)}
                  className="w-full text-left p-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors flex items-center"
                  disabled={isProcessingAddress}
                >
                  <MapPin className="w-4 h-4 text-gray-400 mr-3 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">{suggestion.mainText}</div>
                    <div className="text-sm text-gray-500">{suggestion.secondaryText}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Selected Address Display */}
          {selectedAddress && !isProcessingAddress && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-800 mb-2">
                <CheckCircle className="h-4 w-4" />
                <span className="font-medium">Selected Address:</span>
              </div>
              <div className="text-green-700">
                <div className="font-medium">{selectedAddress.mainText}</div>
                <div className="text-sm">{selectedAddress.secondaryText}</div>
              </div>
              {mapCoordinates && (
                <div className="mt-2 text-sm text-green-600">
                  📍 Coordinates: {mapCoordinates.lat.toFixed(6)}, {mapCoordinates.lng.toFixed(6)}
                </div>
              )}
            </div>
          )}

          {/* Selected Address Processing */}
          {isProcessingAddress && selectedAddress && (
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-blue-800 font-medium">Processing address...</p>
              <p className="text-blue-600 text-sm">{selectedAddress.description}</p>
            </div>
          )}

          {/* Google Map Section */}
          {mapLoaded && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Map className="h-4 w-4" />
                  <span className="font-medium">Interactive Map</span>
                </div>
                <Button
                  onClick={() => setShowMap(!showMap)}
                  variant="outline"
                  size="sm"
                >
                  {showMap ? 'Hide Map' : 'Show Map'}
                </Button>
              </div>
              
              {showMap && (
                <div className="space-y-2">
                  <div 
                    ref={mapRef} 
                    className="w-full h-96 rounded-lg border border-gray-200 bg-gray-100"
                  />
                  <p className="text-sm text-gray-600 text-center">
                    💡 Click anywhere on the map to place a pin, or drag the existing pin to adjust the location
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={handleSkip}
              variant="outline"
              className="flex-1 sm:flex-none"
              disabled={isProcessingAddress}
            >
              <SkipForward className="w-4 h-4 mr-2" />
              Skip & Fill Manually
            </Button>
            
            {selectedAddress && !isProcessingAddress && (
              <Button
                onClick={() => handleAddressSelect(selectedAddress)}
                className="flex-1 sm:flex-none"
              >
                Continue with This Address
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}

            {!selectedAddress && mapLoaded && (
              <Button
                onClick={() => setShowMap(true)}
                variant="outline"
                className="flex-1 sm:flex-none"
              >
                <Navigation className="w-4 h-4 mr-2" />
                Use Map to Select
              </Button>
            )}
          </div>

          {/* Help Text */}
          <div className="text-center text-sm text-gray-500 pt-4 space-y-1">
            <p>🔍 Start typing the street address and we'll show you matching options</p>
            <p>🗺️ Use the interactive map to pinpoint the exact location</p>
            <p>📍 We'll automatically get coordinates and address components for you</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
