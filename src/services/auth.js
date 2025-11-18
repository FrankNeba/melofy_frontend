
// src/services/auth.js
import api from './api';
import { API_ENDPOINTS } from '../constants/api';

/**
 * Login user
 * Endpoint: POST /api/login/
 */
export const login = async (email, password) => {
  try {
    const response = await api.post(API_ENDPOINTS.LOGIN, {
      username:email,
      password,
    });
    console.log(response.data);
    console.log('This is the login data from backend')
    return {
      token: response.data.access,
      user: {
        id: response.data.user.id,
        email,
      },
    };
  } catch (error) {
    console.log(error.response)
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

/**
 * Register new user
 * Endpoint: POST /api/register/
 */
export const register = async (userData) => {
  try {
    const response = await api.post(API_ENDPOINTS.REGISTER, {
      username: userData.username,
      email: userData.email,
      password: userData.password,
      is_artist: userData.is_artist,
      stage_name: userData.stageName,
      primary_genre: userData.primaryGenre,
      experience_level: userData.experienceLevel,
      languages_of_lyrics: userData.languagesOfLyrics,
      current_platforms: userData.currentPlatforms,
      social_media_handles: userData.socialMediaHandles,
      goals_or_interests: userData.goalsOrInterests,
    });
    
    return {
      token: response.data.token,
      user: response.data,
    };
  } catch (error) {
    console.log(error)
    throw new Error(error.response?.data?.message || 'Registration failed');
  }
};
