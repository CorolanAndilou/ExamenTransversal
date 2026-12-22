import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, retry, throwError, timeout, timer } from 'rxjs';

// Solo vale la pena reintentar si falló el servidor o se cortó la red un momento
function canRetry(error: unknown): boolean {
  if (!(error instanceof HttpErrorResponse)) return false;
  return error.status >= 500 || (error.status === 0 && navigator.onLine);
}

// Todas las peticiones a internet pasan por aquí
export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  const start = performance.now();

  return next(request).pipe(
    timeout(8000),
    retry({ count: 2, delay: (error) => (canRetry(error) ? timer(1000) : throwError(() => error)) }),
    finalize(() => {
      const time = Math.round(performance.now() - start);
      console.info(`[API] ${request.method} ${request.url} ${time} ms`);
    }),
  );
};
