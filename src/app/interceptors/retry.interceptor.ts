import { inject } from '@angular/core';
import { 
  HttpInterceptorFn,
  HttpErrorResponse 
} from '@angular/common/http';
import { retryWhen, catchError } from 'rxjs/operators';
import { ErrorHandlerService } from '../services/error-handler.service';

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  const errorHandler = inject(ErrorHandlerService);

  return next(req).pipe(
    retryWhen(errorHandler.retryStrategy(3, 1000)),
    catchError((error: HttpErrorResponse) => {
      return errorHandler.handleError(error);
    })
  );
};