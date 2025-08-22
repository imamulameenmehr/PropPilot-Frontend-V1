'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { useOrganizationStore } from '@/stores/organizationStore';
import { Check, Star, Building2, Users, Home, CreditCard, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Plan {
  id: string;
  name: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  popular?: boolean;
  maxProperties: number;
  maxUsers: number;
  maxUnits: number;
}

export default function PlanSelectionPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const router = useRouter();
  const { user } = useAuthStore();
  const { currentOrganization } = useOrganizationStore();
  const { toast } = useToast();

  const plans: Plan[] = [
    {
      id: 'starter',
      name: 'Starter',
      price: billingCycle === 'monthly' ? 29 : 290,
      billingCycle,
      features: [
        'Up to 10 properties',
        'Up to 5 team members',
        'Basic reporting',
        'Email support',
        'Mobile app access'
      ],
      maxProperties: 10,
      maxUsers: 5,
      maxUnits: 50
    },
    {
      id: 'professional',
      name: 'Professional',
      price: billingCycle === 'monthly' ? 79 : 790,
      billingCycle,
      features: [
        'Up to 50 properties',
        'Up to 15 team members',
        'Advanced reporting & analytics',
        'Priority support',
        'API access',
        'Custom branding',
        'Advanced automation'
      ],
      popular: true,
      maxProperties: 50,
      maxUsers: 15,
      maxUnits: 250
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: billingCycle === 'monthly' ? 199 : 1990,
      billingCycle,
      features: [
        'Unlimited properties',
        'Unlimited team members',
        'Custom integrations',
        'Dedicated account manager',
        'White-label solution',
        'Advanced security features',
        'Custom training'
      ],
      maxProperties: -1,
      maxUsers: -1,
      maxUnits: -1
    }
  ];

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleBillingToggle = () => {
    setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly');
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) {
      toast({
        title: "No Plan Selected",
        description: "Please select a plan to continue",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      // TODO: Integrate with Stripe
      // For now, simulate successful subscription
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Subscription Successful!",
        description: "Welcome to PropPilot! Your account is now active.",
        variant: "success",
      });
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      toast({
        title: "Subscription Failed",
        description: "There was an error processing your subscription. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getSelectedPlan = () => plans.find(plan => plan.id === selectedPlan);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your Plan
          </h1>
          <p className="text-gray-600">
            Select the perfect plan for your property management needs
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                billingCycle === 'yearly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Yearly
              <span className="ml-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl shadow-lg p-6 transition-all duration-200 ${
                selectedPlan === plan.id
                  ? 'ring-2 ring-blue-600 scale-105'
                  : 'hover:shadow-xl hover:scale-105'
              } ${plan.popular ? 'border-2 border-blue-500' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                  <span className="text-gray-600">/{billingCycle === 'monthly' ? 'mo' : 'year'}</span>
                </div>
                
                {/* Plan Limits */}
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center justify-center gap-2">
                    <Home className="w-4 h-4" />
                    <span>
                      {plan.maxProperties === -1 ? 'Unlimited' : `Up to ${plan.maxProperties}`} Properties
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>
                      {plan.maxUsers === -1 ? 'Unlimited' : `Up to ${plan.maxUsers}`} Team Members
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span>
                      {plan.maxUnits === -1 ? 'Unlimited' : `Up to ${plan.maxUnits}`} Units
                    </span>
                  </div>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Select Button */}
              <button
                onClick={() => handlePlanSelect(plan.id)}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                  selectedPlan === plan.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {selectedPlan === plan.id ? 'Selected' : 'Select Plan'}
              </button>
            </div>
          ))}
        </div>

        {/* Selected Plan Summary */}
        {selectedPlan && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Selected Plan Summary</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Plan Details</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-medium">{getSelectedPlan()?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Billing:</span>
                    <span className="font-medium capitalize">{billingCycle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span className="font-medium">${getSelectedPlan()?.price}/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">What's Included</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  {getSelectedPlan()?.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-500" />
                      <span>{feature}</span>
                    </div>
                  ))}
                  {getSelectedPlan()?.features && getSelectedPlan()!.features.length > 3 && (
                    <span className="text-blue-600 text-sm">+{getSelectedPlan()!.features.length - 3} more features</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={() => router.push('/onboarding')}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Back to Organization Setup
          </button>
          
          {selectedPlan && (
            <button
              onClick={handleSubscribe}
              disabled={isProcessing}
              className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  Start Subscription
                  <CreditCard className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Additional Info */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>All plans include a 14-day free trial. Cancel anytime.</p>
          <p className="mt-1">Need a custom plan? <a href="#" className="text-blue-600 hover:underline">Contact us</a></p>
        </div>
      </div>
    </div>
  );
}
