
// src/constants/api.js
// ⚠️ IMPORTANT: Replace with your actual backend URL
export const API_BASE_URL = 'http://192.168.1.162:8000';

// Replace with your actual backend URL
// export const API_BASE_URL = 'https://your-backend-api.com';

export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/api/users/login/',
  REGISTER: '/api/users/register/',
  
  // Songs
  UPLOAD_SONG: '/api/music/upload-song/',
  SONG_FEEDBACK: (songId) => `/api/music/song-feedback/${songId}/`,
  SONG_ANALYTICS: (songId) => `/api/music/song-analytics/${songId}/`,
  SONGS: '/api/music/songs/',
  
  // Social & Branding
  SOCIAL_CONTENT: (songId) => `/api/music/social-content/${songId}/`,
  RELEASE_PLAN: (songId) => `/api/music/release-plan/${songId}/`,
  BRANDING: (artistId) => `/api/music/branding/${artistId}/`,
  
  // Profile & Discovery
  PROFILE: (userId) => `/api/users/profile/`,
  DISCOVER_ARTISTS: '/api/users/discover-artists/',

};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};