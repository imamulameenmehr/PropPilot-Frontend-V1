import { create } from 'zustand';
import { Organization, OrganizationMember, CreateOrganizationData } from '@/types';
import { organizationsAPI } from '@/lib/api';

interface OrganizationState {
	currentOrganization: Organization | null;
	members: OrganizationMember[];
	isLoading: boolean;
	error: string | null;
	lastFetched: number | null; // Timestamp of last fetch
	isInitialized: boolean; // Whether we've ever fetched data
}

interface OrganizationActions {
	// Organization management
	getCurrentOrganization: (forceRefresh?: boolean) => Promise<Organization | null>;
	createOrganization: (data: CreateOrganizationData) => Promise<boolean>;
	updateOrganization: (id: string, data: Partial<Organization>) => Promise<boolean>;
	
	// Member management
	getMembers: (organizationId: string) => Promise<void>;
	
	// State management
	setLoading: (loading: boolean) => void;
	setError: (error: string | null) => void;
	clearError: () => void;
	setCurrentOrganization: (organization: Organization | null) => void;
	
	// Background refresh
	refreshInBackground: () => Promise<void>;
}

export const useOrganizationStore = create<OrganizationState & OrganizationActions>((set, get) => ({
	// Initial state
	currentOrganization: null,
	members: [],
	isLoading: false,
	error: null,
	lastFetched: null,
	isInitialized: false,

	// Organization management
	getCurrentOrganization: async (forceRefresh: boolean = false) => {
		try {
			const state = get();
			const now = Date.now();
			const cacheAge = state.lastFetched ? now - state.lastFetched : Infinity;
			const cacheValid = cacheAge < 5 * 60 * 1000; // 5 minutes cache
			
			// If we have cached data and it's still valid, return it immediately
			if (!forceRefresh && state.currentOrganization && cacheValid && state.isInitialized) {
				console.log('Returning cached organization data (age:', Math.round(cacheAge / 1000), 's)');
				return state.currentOrganization;
			}
			
			// Only show loading if we don't have any data or if forcing refresh
			if (!state.currentOrganization || forceRefresh) {
				set({ isLoading: true, error: null });
			}
			
			const response = await organizationsAPI.getCurrent();
			console.log('Raw API response:', response);
			
			if (response.success && response.data?.organization) {
				const organization = response.data.organization;
				console.log('Extracted organization:', organization);
				
				set({
					currentOrganization: organization,
					isLoading: false,
					error: null,
					lastFetched: now,
					isInitialized: true,
				});
				return organization;
			} else {
				console.log('No organization found in response:', response);
				set({
					isLoading: false,
					error: response.error || 'Invalid organization response format',
				});
				return null;
			}
		} catch (error: any) {
			console.error('Error in getCurrentOrganization:', error);
			set({
				isLoading: false,
				error: error.response?.data?.error || error.message || 'Failed to get organization',
			});
			return null;
		}
	},

	createOrganization: async (data: CreateOrganizationData) => {
		try {
			set({ isLoading: true, error: null });
			
			const response = await organizationsAPI.create(data);
			
			// Backend returns { organization, onboardingFlag } structure
			if (response.organization) {
				set({
					currentOrganization: response.organization,
					isLoading: false,
					error: null,
				});
				return true;
			} else {
				set({
					isLoading: false,
					error: 'Invalid response format from server',
				});
				return false;
			}
		} catch (error: any) {
			set({
				isLoading: false,
				error: error.response?.data?.error || error.message || 'Failed to create organization',
			});
			return false;
		}
	},

	updateOrganization: async (id: string, data: Partial<Organization>) => {
		try {
			set({ isLoading: true, error: null });
			
			const response = await organizationsAPI.update(id, data);
			
			if (response.success && response.data) {
				set({
					currentOrganization: response.data,
					isLoading: false,
					error: null,
				});
				return true;
			} else {
				set({
					isLoading: false,
					error: response.error || 'Failed to update organization',
				});
				return false;
			}
		} catch (error: any) {
			set({
				isLoading: false,
				error: error.response?.data?.error || error.message || 'Failed to update organization',
			});
			return false;
		}
	},

	// Member management
	getMembers: async (organizationId: string) => {
		try {
			set({ isLoading: true, error: null });
			
			const response = await organizationsAPI.getMembers(organizationId);
			
			if (response.success && response.data) {
				set({
					members: response.data,
					isLoading: false,
					error: null,
				});
			} else {
				set({
					isLoading: false,
					error: response.error || 'Failed to get members',
				});
			}
		} catch (error: any) {
			set({
				isLoading: false,
				error: error.response?.data?.error || error.message || 'Failed to get members',
			});
		}
	},

	// State management
	setLoading: (loading: boolean) => set({ isLoading: loading }),
	setError: (error: string | null) => set({ error }),
	clearError: () => set({ error: null }),
	setCurrentOrganization: (organization: Organization | null) => set({ currentOrganization: organization }),
	
	// Background refresh
	refreshInBackground: async () => {
		try {
			const state = get();
			if (state.currentOrganization) {
				console.log('Refreshing organization data in background...');
				await get().getCurrentOrganization(true); // Force refresh
			}
		} catch (error) {
			console.error('Background refresh failed:', error);
		}
	},
}));
