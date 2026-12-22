import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { LocationInfoService } from './location-info.service';

describe('LocationInfoService', () => {
  it.each([
    [{ address: { road: 'Agustinas', city: 'Santiago' } }, 'Agustinas, Santiago'],
    [{ address: { town: 'Pirque' } }, 'Pirque'],
    [{ error: 'Unable to geocode' }, null],
  ])('convierte %o en %s', async (response, expected) => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const result = TestBed.inject(LocationInfoService).getAddress(-33.4, -70.6);
    const request = TestBed.inject(HttpTestingController).expectOne((r) => r.url.includes('nominatim'));
    expect(request.request.params.get('lat')).toBe('-33.4');
    expect(request.request.params.get('lon')).toBe('-70.6');
    request.flush(response);
    expect(await result).toBe(expected);
  });
});
