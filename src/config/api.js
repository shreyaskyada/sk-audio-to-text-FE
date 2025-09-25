// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/api/v1/health`,
  LOGIN: `${API_BASE_URL}/api/v1/auth/login`,
  TRANSCRIBE: `${API_BASE_URL}/api/v1/transcribe`,
};

export default API_BASE_URL;

