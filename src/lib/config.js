const sanitizeBaseUrl = (url) => {
  if (!url) return "";
  return url.endsWith("/") ? url.slice(0, -1) : url;
};

const envBase = sanitizeBaseUrl(import.meta.env.VITE_API_URL);

export const API_BASE_URL = envBase || "http://localhost:5000/api";
export const API_AUTH_URL = `${API_BASE_URL}/auth`;


