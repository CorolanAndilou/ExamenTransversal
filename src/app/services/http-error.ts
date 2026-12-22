import { HttpErrorResponse } from '@angular/common/http';

// Explica con palabras simples por qué falló internet
export function explainError(error: unknown): string {
  const status = error instanceof HttpErrorResponse ? error.status : 0;

  if (status === 0) return 'No hay conexión. Intenta de nuevo cuando vuelva internet.';
  if (status >= 400 && status < 500) return 'Internet rechazó la solicitud. Revisa los datos del reporte.';
  if (status >= 500 && status < 600) return 'El servidor falló. Intenta de nuevo más tarde.';

  return 'Algo salió mal. Intenta de nuevo.';
}
