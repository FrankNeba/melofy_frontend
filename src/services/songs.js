
// src/services/songs.js
// src/services/songs.js
import api from './api';
import { API_ENDPOINTS } from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';


export const uploadSong = async (songData) => {
  // Get token manually (no interceptor)
  const token = await AsyncStorage.getItem('token');
  // Or if you saved it as 'token':
  // const token = await AsyncStorage.getItem('token');
  const user = await AsyncStorage.getItem('user')
  const userId = JSON.parse(user)

  if (!token) {
    throw new Error('No token found. Please login again.');
  }

  const formData = new FormData();

  // THIS IS THE EXACT FORMAT THAT WORKS IN REACT NATIVE (JavaScript)
  if (songData.audioFile) {
    formData.append('audio_file', {
      uri: songData.audioFile.uri,
      name: songData.audioFile.name || 'song.mp3',
      type: songData.audioFile.mimeType || 'audio/mpeg',
    });
  }

  formData.append('title', songData.title);
   formData.append('user', userId.id);
  formData.append('language', songData.language || 'english');

  if (songData.lyricsText && songData.lyricsText.trim()) {
    formData.append('lyrics_text', songData.lyricsText.trim());
  }

  // DO NOT SEND 'user' — Django gets it from the token!

  try {
    const response = await api.post(API_ENDPOINTS.UPLOAD_SONG, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data', // THIS FIXES "not a file" error
      },
      timeout: 180000,
    });

    console.log('UPLOAD SUCCESS!', response.data);
    return response.data;
  } catch (error) {
    console.error('Upload failed:', error.response?.data);
    throw new Error(JSON.stringify(error.response?.data) || 'Upload failed');
  }
};


/**
 * Get AI feedback for a song (interactive)
 * Endpoint: POST /api/song-feedback/<song_id>/
 */
export const getSongFeedback = async (songId, artistInput = null) => {
  try {
    const endpoint = API_ENDPOINTS.SONG_FEEDBACK(songId);
    
    if (artistInput) {
      // Post new feedback request
      const response = await api.post(endpoint, {
        artist_input: artistInput,
      });
      console.log(response.data)
      return response.data;
    } else {
      // Get existing feedback
      const response = await api.get(endpoint);
      console.log(response.data)
      return response.data;
    }
  } catch (error) {
    console.log(error.response)
    throw new Error(error.response?.data?.message || 'Failed to get feedback');
  }
};

/**
 * Get social media content for a song
 * Endpoint: GET /api/social-content/<song_id>/
 */
export const getSocialContent = async (songId) => {
  try {
    const response = await api.get(API_ENDPOINTS.SOCIAL_CONTENT(songId));
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get social content');
  }
};

/**
 * Get release plan for a song
 * Endpoint: GET /api/release-plan/<song_id>/
 */
export const getReleasePlan = async (songId) => {
  try {
    const response = await api.get(API_ENDPOINTS.RELEASE_PLAN(songId));
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get release plan');
  }
};

/**
 * Get song analytics
 * Endpoint: GET /api/song-analytics/<song_id>/
 */
export const getSongAnalytics = async (songId) => {
  try {
    const response = await api.get(API_ENDPOINTS.SONG_ANALYTICS(songId));
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get analytics');
  }
};
