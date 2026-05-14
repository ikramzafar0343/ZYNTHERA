export const APP_NAME = 'ZYNTHERA';
export const API_URL = import.meta.env.VITE_API_URL || 'https://api.example.com';

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password/:token',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  CHATBOT: '/ai-chatbot',
  MOOD_TRACKER: '/mood-tracker',
  EMOTION_ANALYSIS: '/emotion-analysis',
  REPORTS: '/reports',
  RECOMMENDATIONS: '/recommendations',
  NOTIFICATIONS: '/notifications',
  
  // Admin Routes
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_CONTENT: '/admin/content',
  ADMIN_AI_MONITORING: '/admin/ai-monitoring',
  ADMIN_CRISIS_CENTER: '/admin/crisis-center',
};

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MODERATOR: 'MODERATOR',
  USER: 'USER',
};

export const STORAGE_KEYS = {
  TOKEN: 'token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  THEME: 'theme',
};
