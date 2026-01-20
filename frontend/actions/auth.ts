'use server';

import { cookies } from 'next/headers';
import axios from 'axios';
import { api } from '@/lib/api'; 
import { redirect } from 'next/navigation';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { setCookiesFromResponse } from '@/lib/cookiesHandler';
// Note: importing 'api' here for 'getDemoDataServerAction' usage, 
// but for setup/refresh we might use raw axios to avoid circularity if api uses this file.

const BACKEND_URL = 'http://localhost:5000';

export async function setupTokensAction() {
  try {
    const res = await api.get(`${BACKEND_URL}/setup-tokens`, {
      withCredentials: true 
      // Note: Node axios doesn't auto-store cookies. We must read headers.
    });

    const setCookieHeader = res.headers['set-cookie'];
    if (setCookieHeader) {
    //   const cookieStore = await cookies();
    //   setCookieHeader.forEach((cookieStr) => {
    //     // Simple manual parsing or assume backend sends standard format.
    //     // Format: Name=Value; Path=/; HttpOnly...
    //     // We can just parse Name and Value and some attributes, or use a library. 
    //     // For 'simple setup', we rely on helper or manual check.
    //     // Let's implement a concise parser or direct set if we know exactly what we get.
        
    //     // Actually, we should propagate all attributes properly.
    //     // For this demo, let's parse minimally but robustly enough for the backend we wrote.
    //     const parts = cookieStr.split(';');
    //     const [nameValue, ...attrs] = parts;
    //     const [name, value] = nameValue.split('=');
        
    //     let maxAge = undefined;
    //     let httpOnly = false;
    //     // Simple parsing for demo
    //     attrs.forEach(a => {
    //         if (a.trim().toLowerCase() === 'httponly') httpOnly = true;
    //         if (a.trim().toLowerCase().startsWith('max-age')) maxAge = parseInt(a.split('=')[1]);
    //     });
        
    //     cookieStore.set(name, value, {
    //         httpOnly: true, // we know backend sets this
    //         path: '/',
    //         sameSite: 'strict',
    //         maxAge: maxAge // propagate expiration
    //     });
    //   });

    await setCookiesFromResponse(setCookieHeader);
    }
    return { success: true };
  } catch (error) {
    console.error("Setup tokens failed", error);
    return { success: false };
  }
}

export async function refreshAccessTokenAction() {
  console.log("Server Action: Refreshing Token...");
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;

    // if (!refreshToken) {
    //     console.log("Server Action: No refresh token found");
    //     redirect('/redirect?reason=refresh-failed')
    // }

    // Call Backend
    const res = await api.post(`${BACKEND_URL}/refresh`, {}, {
      headers: {
        Cookie: `refreshToken=${refreshToken}`
      },
      withCredentials: true
    });

    // Parse Set-Cookie for accessToken
    const setCookieHeader = res.headers['set-cookie'];
    if (setCookieHeader) {
      //  setCookieHeader.forEach((cookieStr) => {
      //    if (cookieStr.includes('accessToken')) {
      //       const parts = cookieStr.split(';');
      //       const [nameValue, ...attrs] = parts;
      //       const [name, value] = nameValue.split('=');
      //        // Parse Max-Age
      //       let maxAge = 15; // default from backend
      //        attrs.forEach(a => {
      //           if (a.trim().toLowerCase().startsWith('max-age')) maxAge = parseInt(a.split('=')[1]);
      //       });

      //       cookieStore.set('accessToken', value, {
      //           httpOnly: true,
      //           path: '/',
      //           sameSite: 'strict',
      //           maxAge: maxAge
      //       });
      //    }
      //  });

      await setCookiesFromResponse(setCookieHeader);
    }
    return true;
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Server Action: Refresh failed", error?.response?.data || error.message);
    redirect('/redirect?reason=refresh-failed')
  }
}

export async function getDemoDataServerAction() {
  // Uses the Server-Side Axios instance (which should handle token attachment)
  try {
    const res = await api.get('/demo');
    return { success: true, data: res.data };
  } catch (error: any) {
    if (isRedirectError(error)) throw error;
    console.error("Server Action Demo failed", error.message);
    return { success: false, error: "Failed" }; // Interceptor in api.ts should have retried if possible
  }
}
