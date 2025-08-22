'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Search, SkipForward, ArrowRight, Loader2, Building } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  propertyType: string;
}

interface UnitCreationWizardProps {
  onPropertySelected: (property: Property) => void;
  onSkip: () => void;
}

export default function UnitCreationWizard({ onPropertySelected, onSkip }: UnitCreationWizardProps) {
  const { toast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch properties on mount
  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setIsLoadingProperties(true);
      const response = await fetch('/api/properties?limit=100', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }

      const data = await response.json();
      setProperties(data.properties || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch properties. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingProperties(false);
    }
  };

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property);
  };

  const handleContinue = () => {
    if (selectedProperty) {
      onPropertySelected(selectedProperty);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  const filteredProperties = properties.filter(property =>
    property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Building className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Select a Property First
          </CardTitle>
          <CardDescription className="text-gray-600">
            Choose the property where you want to add a new unit. This will help us pre-fill the unit details and ensure proper organization.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Property Search */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search properties..."
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  // Limit input length to prevent issues
                  if (value.length <= 200) {
                    setSearchQuery(value);
                  }
                }}
                className="flex-1"
                disabled={isLoadingProperties}
              />
            </div>
          </div>

          {/* Properties List */}
          <div className="space-y-3">
            <h3 className="text-lg font-medium text-gray-900">Available Properties</h3>
            
            {isLoadingProperties ? (
              <div className="text-center p-8">
                <Loader2 className="w-8 h-8 text-green-600 animate-spin mx-auto mb-2" />
                <p className="text-gray-600">Loading properties...</p>
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="text-center p-8 text-gray-500">
                {searchQuery ? 'No properties match your search.' : 'No properties available.'}
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2">
                {filteredProperties.map((property) => (
                  <button
                    key={property.id}
                    onClick={() => handlePropertySelect(property)}
                    className={`w-full text-left p-4 border rounded-lg transition-all ${
                      selectedProperty?.id === property.id
                        ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{property.name}</div>
                        <div className="text-sm text-gray-600 mt-1">
                          {property.address}, {property.city}, {property.state}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Type: {property.propertyType}
                        </div>
                      </div>
                      {selectedProperty?.id === property.id && (
                        <div className="ml-3">
                          <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={handleSkip}
              variant="outline"
              className="flex-1 sm:flex-none"
            >
              <SkipForward className="w-4 h-4 mr-2" />
              Skip & Fill Manually
            </Button>
            
            {selectedProperty && (
              <Button
                onClick={handleContinue}
                className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700"
              >
                Continue with Selected Property
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>

          {/* Help Text */}
          <div className="text-center text-sm text-gray-500 pt-4">
            <p>💡 Tip: Select a property to automatically associate the new unit</p>
            <p>🏢 The unit will be properly linked to the selected property in your portfolio</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
