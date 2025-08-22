'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  MapPin,
  Bed,
  Bath,
  Square,
  Calendar,
  DollarSign,
  Phone,
  Mail,
  Globe,
  Eye,
  TrendingUp,
  Loader2,
  ArrowLeft,
  Share2,
  Heart
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PublicProperty {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: string;
  description: string;
  bedrooms: number;
  bathrooms: number;
  squareFootage: number;
  yearBuilt: number;
  rentAmount: number;
  aiSuggestedRent: number;
  aiDataConfidence: number;
  seoUrl: string;
  externalViews: number;
  externalInquiries: number;
  createdAt: string;
  updatedAt: string;
}

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  message: string;
  preferredContact: 'email' | 'phone';
}

export default function PublicPropertyPage() {
  const params = useParams();
  const router = useRouter();
  const seoUrl = params.seoUrl as string;
  
  const [property, setProperty] = useState<PublicProperty | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState<ContactForm>({
    name: '',
    email: '',
    phone: '',
    message: '',
    preferredContact: 'email'
  });

  useEffect(() => {
    if (seoUrl) {
      fetchProperty();
      trackView();
    }
  }, [seoUrl]);

  const fetchProperty = async () => {
    try {
      const response = await fetch(`/api/properties/public/${seoUrl}`);
      
      if (response.ok) {
        const data = await response.json();
        setProperty(data.property);
      } else {
        console.error('Property not found');
        router.push('/404');
      }
    } catch (error) {
      console.error('Error fetching property:', error);
      router.push('/404');
    } finally {
      setIsLoading(false);
    }
  };

  const trackView = async () => {
    try {
      await fetch(`/api/properties/${seoUrl}/track-view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/properties/${seoUrl}/track-inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });

      if (response.ok) {
        setShowContactForm(false);
        setContactForm({
          name: '',
          email: '',
          phone: '',
          message: '',
          preferredContact: 'email'
        });
        alert('Thank you for your inquiry! We will contact you soon.');
      } else {
        alert('Failed to submit inquiry. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting inquiry:', error);
      alert('Failed to submit inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof ContactForm, value: string) => {
    setContactForm(prev => ({ ...prev, [field]: value }));
  };

  const shareProperty = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property?.name || 'Property Listing',
          text: `Check out this ${property?.propertyType} in ${property?.city}, ${property?.state}`,
          url: window.location.href
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Property Not Found</h1>
          <p className="text-neutral-600 mb-4">The property you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-neutral-900">Property Listings</h1>
                <p className="text-sm text-neutral-500">Find your perfect home</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={shareProperty}
                className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                title="Share Property"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                title="Save Property"
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Property Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Header */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-neutral-900 mb-2">{property.name}</h1>
                  <div className="flex items-center gap-2 text-neutral-600 mb-3">
                    <MapPin className="w-5 h-5" />
                    <span>{property.address}, {property.city}, {property.state} {property.zipCode}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                      {property.propertyType}
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      Available
                    </span>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    ${property.rentAmount?.toLocaleString() || property.aiSuggestedRent?.toLocaleString()}/month
                  </div>
                  {!property.rentAmount && property.aiSuggestedRent && (
                    <div className="text-sm text-neutral-500">
                      AI Suggested • {Math.round(property.aiDataConfidence * 100)}% confidence
                    </div>
                  )}
                </div>
              </div>

              {property.description && (
                <p className="text-neutral-700 leading-relaxed">{property.description}</p>
              )}
            </div>

            {/* Property Specifications */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h2 className="text-xl font-semibold text-neutral-900 mb-4">Property Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-2">
                    <Bed className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">{property.bedrooms || 'N/A'}</div>
                  <div className="text-sm text-neutral-500">Bedrooms</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-2">
                    <Bath className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">{property.bathrooms || 'N/A'}</div>
                  <div className="text-sm text-neutral-500">Bathrooms</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-2">
                    <Square className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">
                    {property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : 'N/A'}
                  </div>
                  <div className="text-sm text-neutral-500">Square Feet</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mx-auto mb-2">
                    <Calendar className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">{property.yearBuilt || 'N/A'}</div>
                  <div className="text-sm text-neutral-500">Year Built</div>
                </div>
              </div>
            </div>

            {/* Analytics */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h2 className="text-xl font-semibold text-neutral-900 mb-4">Property Insights</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                    <Eye className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-neutral-900">{property.externalViews}</div>
                    <div className="text-sm text-neutral-500">Views</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-neutral-900">{property.externalInquiries}</div>
                    <div className="text-sm text-neutral-500">Inquiries</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Sidebar */}
          <div className="space-y-6">
            {/* Contact Form */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h2 className="text-xl font-semibold text-neutral-900 mb-4">Interested in this property?</h2>
              
              {!showContactForm ? (
                <div className="space-y-4">
                  <p className="text-neutral-600 text-sm">
                    Get in touch with us to schedule a viewing or ask any questions about this property.
                  </p>
                  <button
                    onClick={() => setShowContactForm(true)}
                    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Contact Us
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Your full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="your.email@example.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Tell us about your interest in this property..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Preferred Contact Method
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="preferredContact"
                          value="email"
                          checked={contactForm.preferredContact === 'email'}
                          onChange={(e) => handleInputChange('preferredContact', e.target.value as 'email' | 'phone')}
                          className="w-4 h-4 text-blue-600 border-neutral-300 focus:ring-blue-500"
                        />
                        <span className="text-sm text-neutral-700">Email</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="preferredContact"
                          value="phone"
                          checked={contactForm.preferredContact === 'phone'}
                          onChange={(e) => handleInputChange('preferredContact', e.target.value as 'email' | 'phone')}
                          className="w-4 h-4 text-blue-600 border-neutral-300 focus:ring-blue-500"
                        />
                        <span className="text-sm text-neutral-700">Phone</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                          Sending...
                        </>
                      ) : (
                        'Send Message'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowContactForm(false)}
                      className="px-4 py-2 text-neutral-700 bg-neutral-100 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Quick Contact Info */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Contact</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg">
                    <Phone className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-neutral-700">(555) 123-4567</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg">
                    <Mail className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-neutral-700">info@example.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg">
                    <Globe className="w-4 h-4 text-purple-600" />
                  </div>
                  <span className="text-neutral-700">www.example.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
