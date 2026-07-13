// Central API configuration
// On Vercel, set VITE_API_URL environment variable to your backend URL (e.g. Railway/Render)
// For local dev, it defaults to http://127.0.0.1:8000
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default API_BASE_URL;
