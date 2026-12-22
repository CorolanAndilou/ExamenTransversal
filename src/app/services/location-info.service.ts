import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { environment } from '../../environments/environment';

// La parte de la respuesta de Nominatim que usamos. Cualquier dato puede faltar
interface NominatimDto {
  address?: { road?: string; city?: string; town?: string; village?: string };
}

// Convierte coordenadas en una dirección (OpenStreetMap Nominatim)
@Injectable({ providedIn: 'root' })
export class LocationInfoService {
  private readonly http = inject(HttpClient);

  // Devuelve algo como «Agustinas, Santiago», o null si no hay datos
  async getAddress(latitude: number, longitude: number): Promise<string | null> {
    const params = { format: 'jsonv2', lat: latitude, lon: longitude, 'accept-language': 'es' };
    const data = await firstValueFrom(
      this.http.get<NominatimDto>(environment.addressUrl, { params }).pipe(timeout(8000)),
    );

    const street = data.address?.road;
    const city = data.address?.city ?? data.address?.town ?? data.address?.village;
    return [street, city].filter(Boolean).join(', ') || null;
  }
}
