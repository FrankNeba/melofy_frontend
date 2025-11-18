
// src/services/profile.js
import api from './api';
import { API_ENDPOINTS } from '../constants/api';

/**
 * Get user profile
 * Endpoint: GET /api/profile/<user_id>/
 */
export const getProfile = async (userId) => {
  try {
    const response = await api.get(API_ENDPOINTS.PROFILE(userId));
    console.log('Fetched profile:');
    console.log(response.data);
    console.log('This is the profile data from backend')
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get profile');
  }
};

/**
 * Update user profile
 * Endpoint: PUT /api/profile/<user_id>/
 */
export const updateProfile = async (userId, profileData) => {
  try {
    const response = await api.put(API_ENDPOINTS.PROFILE(userId), {
      language_preference: profileData.languagePreference,
      UI_mode_preference: profileData.uiModePreference,
      ...profileData,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update profile');
  }
};

/**
 * Get branding suggestions
 * Endpoint: GET /api/branding/<artist_id>/
 */
export const getBranding = async (artistId) => {
  try {
    const response = await api.get(API_ENDPOINTS.BRANDING(artistId));
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get branding');
  }
};

/**
 * Discover artists
 * Endpoint: GET /api/discover-artists/
 */
export const discoverArtists = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.genre) params.append('genre', filters.genre);
    if (filters.style) params.append('style', filters.style);
    
    const url = `${API_ENDPOINTS.DISCOVER_ARTISTS}${params.toString() ? '?' + params.toString() : ''}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to discover artists');
  }
};