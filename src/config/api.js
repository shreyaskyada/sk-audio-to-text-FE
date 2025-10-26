// API Configuration
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "https://audio-to-text-api-self.vercel.app";

export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/api/v1/health`,
  LOGIN: `${API_BASE_URL}/api/v1/auth/login`,
  TRANSCRIBE: `${API_BASE_URL}/api/v1/transcribe`,
  FEEDBACK: `${API_BASE_URL}/api/v1/feedback`,
  BASE_URL: API_BASE_URL,
};

export default API_BASE_URL;
