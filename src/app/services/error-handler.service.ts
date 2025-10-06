import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { retryWhen, mergeMap, finalize } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  
  constructor() {}

  handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request: Please check your input';
          break;
        case 401:
          errorMessage = 'Unauthorized: Please login again';
          break;
        case 403:
          errorMessage = 'Forbidden: You do not have permission';
          break;
        case 404:
          errorMessage = 'Not Found: The requested resource was not found';
          break;
        case 500:
          errorMessage = 'Internal Server Error: Please try again later';
          break;
        case 502:
          errorMessage = 'Bad Gateway: Server is temporarily unavailable';
          break;
        case 503:
          errorMessage = 'Service Unavailable: Please try again later';
          break;
        default:
          errorMessage = `Server error: ${error.status} - ${error.message}`;
      }
    }

    console.error('HTTP Error:', {
      status: error.status,
      message: errorMessage,
      url: error.url,
      error: error.error
    });

    return throwError(() => ({
      message: errorMessage,
      status: error.status,
      error: error.error
    }));
  }

  retryStrategy = (maxRetries: number = 3, scalingDuration: number = 1000) => {
    return (attempts: Observable<any>) => {
      return attempts.pipe(
        mergeMap((error, i) => {
          const retryAttempt = i + 1;
          
          if (retryAttempt > maxRetries || 
              (error.status >= 400 && error.status < 500 && error.status !== 408)) {
            return throwError(() => error);
          }
          
          console.log(`Retrying HTTP request, attempt ${retryAttempt}/${maxRetries}`);
          
          return timer(retryAttempt * scalingDuration);
        }),
        finalize(() => console.log('HTTP retry strategy completed'))
      );
    };
  };

  shouldRetry(error: HttpErrorResponse): boolean {
    return error.status >= 500 || 
           error.status === 408 || 
           error.status === 429 ||
           error.status === 0;
  }
}