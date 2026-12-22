import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';

interface NominatimDto {
  address?: { road?: string; city?: string; town?: string; village?: string };
}

@Injectable({ providedIn: 'root' })
export class LocationInfoService {
  private readonly http = inject(HttpClient);

  async getAddress(latitude: number, longitude: number): Promise<string | null> {
    const params = { format: 'jsonv2', lat: latitude, lon: longitude, 'accept-language': 'es' };
    const data = await firstValueFrom(this.http.get<NominatimDto>(environment.addressUrl, { params }));

    const street = data.address?.road;
    const city = data.address?.city ?? data.address?.town ?? data.address?.village;
    return [street, city].filter(Boolean).join(', ') || null;
  }
}
