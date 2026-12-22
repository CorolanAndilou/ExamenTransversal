import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import type { Report } from '../models/report.model';

import { ReportApiService } from './report-api.service';

describe('ReportApiService', () => {
  it('envía el reporte con PUT a su propia dirección', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const report = { id: '7', title: 'Bache' } as Report;
    const sending = TestBed.inject(ReportApiService).send(report);

    const request = TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/reports/7.json`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(report);
    request.flush(report);
    await expect(sending).resolves.toBeUndefined();
  });

  it('borra el reporte con DELETE', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const removing = TestBed.inject(ReportApiService).remove('7');

    const request = TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/reports/7.json`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
    await expect(removing).resolves.toBeUndefined();
  });

  it('lee los reportes y completa los datos vacíos', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(ReportApiService);
    const http = TestBed.inject(HttpTestingController);

    const reading = service.getAll();
    http.expectOne(`${environment.apiUrl}/reports.json`).flush({ '7': { id: '7', title: 'Bache' } });
    expect(await reading).toEqual([
      { id: '7', title: 'Bache', photo: null, latitude: null, longitude: null, accuracy: null, address: null },
    ]);

    const empty = service.getAll();
    http.expectOne(`${environment.apiUrl}/reports.json`).flush(null);
    expect(await empty).toEqual([]);
  });
});
