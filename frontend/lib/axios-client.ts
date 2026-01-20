
import axios from 'axios';
import { refreshAccessTokenAction } from '@/actions/auth';

export const clientApi = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true, // Important for cookies
});

clientApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log("Client Interceptor: 401 detected. Refreshing token...");
      
      try {
        const success = await refreshAccessTokenAction(); // Call Server Action
        console.log("helo............................")
        if (success) {
           console.log("Client Interceptor: Refresh success. Retrying...");
           return clientApi(originalRequest);
        }
      } catch (refreshError) {
        console.error("Client Interceptor: Refresh failed", refreshError);
      }
    }
    return Promise.reject(error);
  }
);
