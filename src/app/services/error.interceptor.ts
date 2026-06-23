import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export let lastValidationError: string | null = null;
export let lastValidationTimestamp: number = 0;

export function clearValidationError() {
  lastValidationError = null;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: any) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 422) {
          const errBody = error.error;
          if (errBody && errBody.errors) {
            // Extract and format validation errors
            const messages = Object.values(errBody.errors).flat();
            if (messages.length > 0) {
              lastValidationError = messages.join('<br>');
              lastValidationTimestamp = Date.now();
            }
          } else if (errBody && errBody.message) {
            lastValidationError = errBody.message;
            lastValidationTimestamp = Date.now();
          }
        } else {
          // For other errors, check if they have a message
          const errBody = error.error;
          if (errBody && typeof errBody === 'object' && errBody.message) {
            lastValidationError = errBody.message;
            lastValidationTimestamp = Date.now();
          }
        }
      }
      return throwError(() => error);
    })
  );
};
