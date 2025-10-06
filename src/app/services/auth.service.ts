import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap, shareReplay } from 'rxjs/operators';
import { 
  LoginRequest, 
  LoginResponse, 
  RefreshTokenRequest, 
  RefreshTokenResponse, 
  User, 
  AuthTokens 
} from '../models/auth.model';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'https://api.example.com';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isRefreshingToken = new BehaviorSubject<boolean>(false);
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated$ = this.currentUser$.pipe(map(user => !!user));
  public isRefreshingToken$ = this.isRefreshingToken.asObservable();

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorageService
  ) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    if (this.tokenStorage.hasValidTokens()) {
      this.loadUserFromStorage();
    }
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('current_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error parsing user from storage:', error);
        this.logout();
      }
    }
  }

  login(credentials: LoginRequest): Observable<User> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => this.handleAuthResponse(response)),
        map(response => response.user),
        catchError(this.handleError)
      );
  }

  logout(): void {
    this.tokenStorage.clearTokens();
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
    this.refreshTokenSubject.next(null);
  }

  refreshToken(): Observable<string> {
    if (this.isRefreshingToken.value) {
      return this.refreshTokenSubject.asObservable().pipe(
        shareReplay(1)
      );
    }

    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    this.isRefreshingToken.next(true);

    const refreshRequest: RefreshTokenRequest = {
      refresh_token: refreshToken
    };

    return this.http.post<RefreshTokenResponse>(`${this.API_URL}/auth/refresh`, refreshRequest)
      .pipe(
        tap(response => {
          const tokens: AuthTokens = {
            accessToken: response.access_token,
            refreshToken: response.refresh_token,
            expiresIn: Math.floor(Date.now() / 1000) + response.expires_in,
            tokenType: response.token_type
          };
          this.tokenStorage.saveTokens(tokens);
          this.refreshTokenSubject.next(response.access_token);
          this.isRefreshingToken.next(false);
        }),
        map(response => response.access_token),
        catchError(error => {
          this.isRefreshingToken.next(false);
          this.logout();
          return throwError(() => error);
        }),
        shareReplay(1)
      );
  }

  getAccessToken(): string | null {
    return this.tokenStorage.getAccessToken();
  }

  isTokenExpired(): boolean {
    return this.tokenStorage.isTokenExpired();
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private handleAuthResponse(response: LoginResponse): void {
    const tokens: AuthTokens = {
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      expiresIn: Math.floor(Date.now() / 1000) + response.expires_in,
      tokenType: response.token_type
    };

    this.tokenStorage.saveTokens(tokens);
    localStorage.setItem('current_user', JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }

  private handleError(error: any): Observable<never> {
    console.error('Auth error:', error);
    return throwError(() => error);
  }
}