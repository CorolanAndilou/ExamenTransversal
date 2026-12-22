import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { apiInterceptor } from './api.interceptor';
import { explainError } from './http-error';

describe('apiInterceptor', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([apiInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('reintenta si falla el servidor', async () => {
    const result = firstValueFrom(TestBed.inject(HttpClient).get('/x'));
    http.expectOne('/x').flush(null, { status: 503, statusText: 'Error' });
    await vi.advanceTimersByTimeAsync(1000);
    http.expectOne('/x').flush('ok');
    expect(await result).toBe('ok');
  });

  it('no reintenta si la solicitud fue rechazada', async () => {
    const result = firstValueFrom(TestBed.inject(HttpClient).get('/x')).catch((error: unknown) => error);
    http.expectOne('/x').flush(null, { status: 401, statusText: 'Error' });
    await vi.advanceTimersByTimeAsync(3000);
    http.expectNone('/x');
    expect(((await result) as HttpErrorResponse).status).toBe(401);
  });

  it('explica el error según el tipo', () => {
    expect(explainError(new HttpErrorResponse({ status: 0 }))).toContain('No hay conexión');
    expect(explainError(new HttpErrorResponse({ status: 404 }))).toContain('rechazó');
    expect(explainError(new HttpErrorResponse({ status: 503 }))).toContain('servidor');
  });
});
