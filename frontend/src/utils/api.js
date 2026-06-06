const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getApiUrl = (path) => `${API_BASE}${path}`;

export async function request(path, options = {}) {
  const url = getApiUrl(path);
  
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Extract error message from FastAPI HTTPException detail
      const errorMsg = data?.detail || response.statusText || "Request failed";
      throw new Error(errorMsg);
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${path}:`, error);
    throw error;
  }
}
