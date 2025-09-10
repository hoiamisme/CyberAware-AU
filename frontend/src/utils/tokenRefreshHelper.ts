// src/utils/tokenRefreshHelper.ts
import { clearAllTokens, setToken } from './tokenUtils';

/**
 * Generate a fresh token for testing purposes
 */
export async function generateFreshToken(userId: number = 2, email: string = 'demo@tni.au.mil.id', role: string = 'user'): Promise<string | null> {
  try {
    const response = await fetch('/api/auth/generate-fresh-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        email,
        role
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.token) {
      // Clear old tokens and set new one
      clearAllTokens();
      setToken(data.token);
      
      console.log('Fresh token generated and set:', {
        expiresIn: data.expiresIn,
        expiresAt: data.sessionInfo.expiresAt
      });
      
      return data.token;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to generate fresh token:', error);
    return null;
  }
}

/**
 * Quick utility to refresh current user's token
 */
export async function refreshCurrentUserToken(): Promise<boolean> {
  try {
    // Use demo user by default
    const newToken = await generateFreshToken();
    return !!newToken;
  } catch (error) {
    console.error('Failed to refresh current user token:', error);
    return false;
  }
}

/**
 * Generate admin token for testing
 */
export async function generateAdminToken(): Promise<string | null> {
  return generateFreshToken(1, 'admin@tni.au.mil.id', 'admin');
}

/**
 * Generate user token for testing  
 */
export async function generateUserToken(): Promise<string | null> {
  return generateFreshToken(2, 'demo@tni.au.mil.id', 'user');
}
