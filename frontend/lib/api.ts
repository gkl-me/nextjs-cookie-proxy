// lib/api.ts
import axios from 'axios';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { cookies } from 'next/headers';

export const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials:true
  // No withCredentials (server-side irrelevant)
});

// Request interceptor: Dynamically add cookies per call
api.interceptors.request.use(async (config) => {
  const cookieStore = await cookies();
  if (cookieStore.has('accessToken')) {
    config.headers.Cookie = cookieStore.toString(); // All cookies
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor: Refresh on 401
api.interceptors.response.use((response) => response, async (error) => {
  const originalRequest = error.config;
  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    console.log("Server API Interceptor: 401 detected. Refreshing...");
    
    // Import dynamically to avoid circular dependency issues if any (though auth.ts doesn't use api.ts for refresh)
    const { refreshAccessTokenAction } = await import('@/actions/auth');
    
    try {
        const success = await refreshAccessTokenAction();
        if (success) {
            console.log("Server API Interceptor: Refresh success. Retrying...");
            // We need to update the cookie header in the retry request because the old one is stale
            const cookieStore = await cookies();
            originalRequest.headers.Cookie = cookieStore.toString();
            return api(originalRequest);
        }
    } catch (refreshError) {
        if (isRedirectError(refreshError)) throw refreshError;
        console.error("Server API Interceptor: Refresh failed", refreshError);
    }
  }
  return Promise.reject(error);
});
