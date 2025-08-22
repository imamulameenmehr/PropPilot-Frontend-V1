'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, Filter, Eye, MoreHorizontal } from 'lucide-react';

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  image: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  views: number;
}

export function MyUnits() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      // Mock data matching reference
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const mockData: Property[] = [
        {
          id: '1',
          title: 'HouseCall Scheduler',
          price: 7548,
          location: 'Stockton, New Hampshire',
          image: '/api/placeholder/400/200',
          bedrooms: 2,
          bathrooms: 1,
          sqft: 1200,
          views: 145,
        },
        {
          id: '2',
          title: 'Homewise Schedule',
          price: 7548,
          location: 'Syracuse, Connecticut',
          image: '/api/placeholder/400/200',
          bedrooms: 3,
          bathrooms: 2,
          sqft: 1600,
          views: 89,
        },
      ];
      
      setProperties(mockData);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="col-span-12 lg:col-span-8">
        <div className="bg-white rounded-2xl p-6 border border-neutral-200">
          <div className="animate-pulse">
            <div className="flex items-center justify-between mb-6">
              <div className="h-6 bg-neutral-200 rounded w-20"></div>
              <div className="flex gap-3">
                <div className="h-10 bg-neutral-200 rounded w-48"></div>
                <div className="h-10 bg-neutral-200 rounded w-20"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-64 bg-neutral-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-span-12 lg:col-span-8">
      <div className="bg-white rounded-2xl p-6 border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-neutral-900">My Units</h3>
          
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 h-10 pl-10 pr-4 bg-neutral-50 border border-neutral-200 rounded-lg text-sm placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            
            {/* Filter */}
            <button className="flex items-center gap-2 px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {properties.map((property) => (
            <div 
              key={property.id} 
              className="bg-neutral-50 rounded-xl overflow-hidden border border-neutral-200 hover:shadow-lg transition-shadow duration-200"
            >
              {/* Image */}
              <div className="relative h-32 bg-gradient-to-br from-blue-100 to-blue-200">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white/80 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🏠</span>
                  </div>
                </div>
                
                {/* View Icon */}
                <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors">
                  <Eye className="w-4 h-4 text-neutral-600" />
                </button>
              </div>
              
              {/* Content */}
              <div className="p-4">
                {/* Title and Price */}
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-neutral-900 text-sm leading-tight">
                    {property.title}
                  </h4>
                  <span className="text-lg font-bold text-neutral-900">
                    ${property.price.toLocaleString()}
                  </span>
                </div>
                
                {/* Location */}
                <p className="text-sm text-neutral-500 mb-3">
                  📍 {property.location}
                </p>
                
                {/* Amenities */}
                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <span className="flex items-center gap-1">
                    🛏️ {property.bedrooms}
                  </span>
                  <span className="flex items-center gap-1">
                    🚿 {property.bathrooms}
                  </span>
                  <span className="flex items-center gap-1">
                    📐 {property.sqft} sqft
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}