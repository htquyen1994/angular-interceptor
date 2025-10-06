# Angular Token Interceptor & Refresh Token Mechanism

A comprehensive Angular authentication system with automatic token management, refresh token capability, and HTTP interceptors.

## Features

### 🔐 Core Authentication Features
- **Automatic Token Attachment**: Automatically attaches Bearer tokens to all API requests
- **Token Refresh Management**: Automatically refreshes expired tokens without user intervention
- **Race Condition Prevention**: Prevents multiple simultaneous refresh token requests
- **Seamless User Experience**: No unexpected logouts due to token expiration

### 🛠️ Technical Highlights
- **HTTP Interceptors**: Intercepts requests/responses for token management
- **RxJS Integration**: Uses operators like `switchMap`, `catchError`, `shareReplay`, `BehaviorSubject`
- **Centralized Authentication**: Managed through `AuthService` with token storage separation
- **Auto-retry Logic**: Automatically retries failed 401 requests after token refresh
- **Error Handling**: Comprehensive HTTP error handling with retry strategies

## Architecture

### Core Components

1. **AuthService** (`src/app/services/auth.service.ts`)
   - Manages login/logout functionality
   - Handles token refresh logic
   - Maintains user authentication state
   - Provides observables for authentication status

2. **TokenInterceptor** (`src/app/interceptors/token.interceptor.ts`)
   - Automatically attaches tokens to requests
   - Handles 401 responses and triggers token refresh
   - Retries failed requests after successful token refresh

3. **TokenStorageService** (`src/app/services/token-storage.service.ts`)
   - Manages token storage in localStorage
   - Checks token expiration
   - Provides token retrieval and cleanup methods

4. **RetryInterceptor** (`src/app/interceptors/retry.interceptor.ts`)
   - Implements automatic retry logic for failed requests
   - Handles network errors and server issues

## Getting Started

### Installation

```bash
npm install
```

### Running the Application

```bash
npm start
```

The application will be available at `http://localhost:4200`.

### Demo Usage

1. **Navigate to Login** (`/login`)
   - Use any email/password for demo purposes
   - The login will demonstrate the token storage mechanism

2. **Dashboard Testing** (`/dashboard`)
   - Test authenticated API calls
   - View current authentication status
   - Manually trigger token refresh
   - Test API error handling

## Configuration

### API Configuration

Update the `API_URL` in `AuthService` to point to your backend:

```typescript
// src/app/services/auth.service.ts
private readonly API_URL = 'https://your-api-url.com';
```

### Token Storage

The system uses `localStorage` by default. To change storage mechanism, modify `TokenStorageService`:

```typescript
// Example: Switch to sessionStorage
localStorage.setItem(key, value) → sessionStorage.setItem(key, value)
```

## API Integration

### Expected Backend Endpoints

1. **Login Endpoint**: `POST /auth/login`
   ```json
   {
     "email": "user@example.com",
     "password": "password"
   }
   ```

   Response:
   ```json
   {
     "access_token": "eyJ...",
     "refresh_token": "eyJ...",
     "expires_in": 3600,
     "token_type": "Bearer",
     "user": {
       "id": "1",
       "email": "user@example.com",
       "name": "User Name"
     }
   }
   ```

2. **Refresh Token Endpoint**: `POST /auth/refresh`
   ```json
   {
     "refresh_token": "eyJ..."
   }
   ```

   Response:
   ```json
   {
     "access_token": "eyJ...",
     "refresh_token": "eyJ...",
     "expires_in": 3600,
     "token_type": "Bearer"
   }
   ```

### Protected Endpoints

All protected endpoints should return `401 Unauthorized` when the access token is expired. The interceptor will automatically:

1. Detect the 401 response
2. Attempt to refresh the token
3. Retry the original request with the new token
4. If refresh fails, logout the user

## Interceptor Flow

```
Request → TokenInterceptor → Add Bearer Token → API
                ↓
401 Response ← API ← Check Token Validity
                ↓
Refresh Token Request → AuthService
                ↓
New Token ← Store New Token
                ↓
Retry Original Request → API → Success
```

## Security Features

- **No Token Logging**: Tokens are never logged to console in production
- **Automatic Cleanup**: Tokens are cleared on logout
- **Expiration Checking**: Client-side token expiration validation
- **Secure Storage**: Tokens stored in browser storage (consider HttpOnly cookies for production)

## Error Handling

The system handles various error scenarios:

- **Network Errors**: Automatic retry with exponential backoff
- **Server Errors (5xx)**: Configurable retry attempts
- **Authentication Errors (401)**: Automatic token refresh
- **Authorization Errors (403)**: Direct error handling
- **Token Refresh Failures**: Automatic logout

## Development

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.4.

### Development server

```bash
ng serve
```

### Building

```bash
ng build
```

### Running tests

```bash
ng test
```

## Integration with Backend Frameworks

This system works with any backend that follows standard JWT authentication patterns:

- **Node.js**: Express, NestJS, Fastify
- **Python**: Django, FastAPI, Flask
- **Java**: Spring Boot, Quarkus
- **C#**: ASP.NET Core
- **Go**: Gin, Echo, Fiber
- **PHP**: Laravel, Symfony

## Production Considerations

1. **HTTPS Only**: Always use HTTPS in production
2. **Token Security**: Consider short-lived access tokens (15-30 minutes)
3. **Refresh Token Rotation**: Implement refresh token rotation for enhanced security
4. **Rate Limiting**: Implement rate limiting on authentication endpoints
5. **Monitoring**: Monitor failed authentication attempts and token refresh failures

Built with Angular 20 and modern browser features.
