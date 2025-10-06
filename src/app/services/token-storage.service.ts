import { Injectable } from '@angular/core';
import { AuthTokens } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly EXPIRES_IN_KEY = 'expires_in';
  private readonly TOKEN_TYPE_KEY = 'token_type';

  constructor() {}

  saveTokens(tokens: AuthTokens): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refreshToken);
    localStorage.setItem(this.EXPIRES_IN_KEY, tokens.expiresIn.toString());
    if (tokens.tokenType) {
      localStorage.setItem(this.TOKEN_TYPE_KEY, tokens.tokenType);
    }
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  getTokens(): AuthTokens | null {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    const expiresIn = localStorage.getItem(this.EXPIRES_IN_KEY);
    const tokenType = localStorage.getItem(this.TOKEN_TYPE_KEY);

    if (!accessToken || !refreshToken || !expiresIn) {
      return null;
    }

    return {
      accessToken,
      refreshToken,
      expiresIn: parseInt(expiresIn, 10),
      tokenType: tokenType || 'Bearer'
    };
  }

  isTokenExpired(): boolean {
    const expiresIn = localStorage.getItem(this.EXPIRES_IN_KEY);
    if (!expiresIn) {
      return true;
    }

    const expirationTime = parseInt(expiresIn, 10);
    const currentTime = Math.floor(Date.now() / 1000);
    
    return currentTime >= expirationTime;
  }

  clearTokens(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.EXPIRES_IN_KEY);
    localStorage.removeItem(this.TOKEN_TYPE_KEY);
  }

  hasValidTokens(): boolean {
    const tokens = this.getTokens();
    return !!tokens && !this.isTokenExpired();
  }
}