import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/auth.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Dashboard</h1>
        <div class="user-info">
          @if (currentUser()) {
            <span>Welcome, {{ currentUser()?.name || currentUser()?.email }}</span>
          }
          <button class="btn btn-secondary" (click)="logout()">Logout</button>
        </div>
      </header>
      
      <main class="dashboard-content">
        <div class="card">
          <h2>Authentication Status</h2>
          <div class="status-info">
            <p><strong>User:</strong> {{ currentUser()?.email || 'Not logged in' }}</p>
            <p><strong>Token:</strong> {{ hasToken() ? 'Present' : 'Missing' }}</p>
            <p><strong>Token Expired:</strong> {{ isTokenExpired() ? 'Yes' : 'No' }}</p>
          </div>
        </div>
        
        <div class="card">
          <h2>API Test</h2>
          <p>Test authenticated API calls with automatic token attachment:</p>
          
          <div class="api-controls">
            <button 
              class="btn btn-primary" 
              (click)="testApiCall()"
              [disabled]="isApiLoading()"
            >
              @if (isApiLoading()) {
                <span>Testing...</span>
              } @else {
                <span>Test API Call</span>
              }
            </button>
            
            <button 
              class="btn btn-warning" 
              (click)="testProtectedRoute()"
              [disabled]="isApiLoading()"
            >
              Test Protected Route
            </button>
          </div>
          
          @if (apiResponse()) {
            <div class="api-response">
              <h3>API Response:</h3>
              <pre>{{ apiResponse() }}</pre>
            </div>
          }
          
          @if (apiError()) {
            <div class="api-error">
              <h3>API Error:</h3>
              <pre>{{ apiError() }}</pre>
            </div>
          }
        </div>
        
        <div class="card">
          <h2>Token Management</h2>
          <div class="token-controls">
            <button 
              class="btn btn-info" 
              (click)="refreshToken()"
              [disabled]="isRefreshing()"
            >
              @if (isRefreshing()) {
                <span>Refreshing...</span>
              } @else {
                <span>Manual Token Refresh</span>
              }
            </button>
            
            <button class="btn btn-danger" (click)="clearTokens()">
              Clear Tokens
            </button>
          </div>
          
          <div class="demo-note">
            <p><strong>Note:</strong> The TokenInterceptor automatically handles token refresh 
            when it receives a 401 response. Manual refresh is for testing purposes.</p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }
    
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #ddd;
    }
    
    h1 {
      margin: 0;
      color: #333;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .dashboard-content {
      display: grid;
      gap: 1.5rem;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    }
    
    .card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      border: 1px solid #e9ecef;
    }
    
    .card h2 {
      margin-top: 0;
      margin-bottom: 1rem;
      color: #495057;
    }
    
    .status-info p {
      margin: 0.5rem 0;
      color: #6c757d;
    }
    
    .api-controls {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    
    .token-controls {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: background-color 0.3s;
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .btn-primary {
      background: #007bff;
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn-secondary:hover:not(:disabled) {
      background: #545b62;
    }
    
    .btn-warning {
      background: #ffc107;
      color: #212529;
    }
    
    .btn-warning:hover:not(:disabled) {
      background: #e0a800;
    }
    
    .btn-info {
      background: #17a2b8;
      color: white;
    }
    
    .btn-info:hover:not(:disabled) {
      background: #138496;
    }
    
    .btn-danger {
      background: #dc3545;
      color: white;
    }
    
    .btn-danger:hover:not(:disabled) {
      background: #c82333;
    }
    
    .api-response {
      margin-top: 1rem;
      padding: 1rem;
      background: #d4edda;
      border: 1px solid #c3e6cb;
      border-radius: 4px;
    }
    
    .api-error {
      margin-top: 1rem;
      padding: 1rem;
      background: #f8d7da;
      border: 1px solid #f5c6cb;
      border-radius: 4px;
    }
    
    .api-response h3,
    .api-error h3 {
      margin-top: 0;
      margin-bottom: 0.5rem;
    }
    
    pre {
      background: #f8f9fa;
      padding: 0.5rem;
      border-radius: 4px;
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
    }
    
    .demo-note {
      margin-top: 1rem;
      padding: 1rem;
      background: #e7f3ff;
      border: 1px solid #b8daff;
      border-radius: 4px;
      font-size: 0.875rem;
      color: #004085;
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser = signal<User | null>(null);
  isApiLoading = signal(false);
  isRefreshing = signal(false);
  apiResponse = signal<string | null>(null);
  apiError = signal<string | null>(null);

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser.set(this.authService.getCurrentUser());
    
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
      if (!user) {
        this.router.navigate(['/login']);
      }
    });
  }

  hasToken(): boolean {
    return !!this.authService.getAccessToken();
  }

  isTokenExpired(): boolean {
    return this.authService.isTokenExpired();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  testApiCall(): void {
    this.isApiLoading.set(true);
    this.apiResponse.set(null);
    this.apiError.set(null);

    this.http.get('https://jsonplaceholder.typicode.com/posts/1').subscribe({
      next: (response) => {
        this.apiResponse.set(JSON.stringify(response, null, 2));
        this.isApiLoading.set(false);
      },
      error: (error) => {
        this.apiError.set(JSON.stringify({
          message: error.message,
          status: error.status,
          statusText: error.statusText
        }, null, 2));
        this.isApiLoading.set(false);
      }
    });
  }

  testProtectedRoute(): void {
    this.isApiLoading.set(true);
    this.apiResponse.set(null);
    this.apiError.set(null);

    this.http.get('https://api.example.com/protected').subscribe({
      next: (response) => {
        this.apiResponse.set(JSON.stringify(response, null, 2));
        this.isApiLoading.set(false);
      },
      error: (error) => {
        this.apiError.set(JSON.stringify({
          message: 'This is expected to fail since api.example.com is not a real API. In a real app, this would test the interceptor with a protected route.',
          originalError: error.message,
          status: error.status
        }, null, 2));
        this.isApiLoading.set(false);
      }
    });
  }

  refreshToken(): void {
    this.isRefreshing.set(true);
    this.apiResponse.set(null);
    this.apiError.set(null);

    this.authService.refreshToken().subscribe({
      next: (newToken) => {
        this.apiResponse.set(`Token refreshed successfully. New token: ${newToken.substring(0, 20)}...`);
        this.isRefreshing.set(false);
      },
      error: (error) => {
        this.apiError.set(`Token refresh failed: ${error.message}`);
        this.isRefreshing.set(false);
      }
    });
  }

  clearTokens(): void {
    this.authService.logout();
    this.apiResponse.set('Tokens cleared successfully');
    this.apiError.set(null);
  }
}