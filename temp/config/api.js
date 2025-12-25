// API Configuration
export const API_CONFIG = {
  // Base URL for your API
  // Production API: https://api.asas.plus
  BASE_URL: 'https://api.asas.plus/api', // Production API endpoint

  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
    },
    POSTS: {
      GET_ALL: '/post',
      GET_BY_ID: '/post',
      CREATE: '/post',
      UPDATE: '/post',
      DELETE: '/post',
    },
    MESSAGES: {
      CONVERSATIONS: '/message/conversations',
      CONVERSATION: '/message/conversation',
      SEND: '/message/send',
      MARK_READ: '/message/conversation',
      DELETE_MESSAGE: '/message',
      DELETE_CONVERSATION: '/message/conversation',
    },
    // Future endpoints
    COURSES: '/courses',
    USERS: '/users',
  },

  // SignalR Hub URL (built from BASE_URL, but kept for reference)
  // Note: useSignalR builds the URL from BASE_URL: `${API_CONFIG.BASE_URL.replace('/api', '')}/chatHub`
  HUB_URL: 'https://api.asas.plus/chatHub',

  // Request timeout
  TIMEOUT: 10000,
};

// Export BASE_URL for direct use
export const BASE_URL = API_CONFIG.BASE_URL;

// Helper function to build full URL
export const buildUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
}; 
