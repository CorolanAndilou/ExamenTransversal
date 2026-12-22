import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { environment } from '../../environments/environment';
import type { Report } from '../models/report.model';

// Así llega un reporte desde Firebase, que no guarda los datos vacíos
type ReportDto = Omit<Report, 'photo' | 'latitude' | 'longitude' | 'address'> &
  Partial<Pick<Report, 'photo' | 'latitude' | 'longitude' | 'address'>>;

// Habla con la base de datos en internet (Firebase, por REST)
@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private readonly http = inject(HttpClient);

  // Lee todos los reportes de internet
  async getAll(): Promise<Report[]> {
    const url = `${environment.apiUrl}/reports.json`;
    const data = await firstValueFrom(this.http.get<Record<string, ReportDto> | null>(url).pipe(timeout(10000)));

    return Object.values(data ?? {}).map((item) => ({
      ...item,
      photo: item.photo ?? null,
      latitude: item.latitude ?? null,
      longitude: item.longitude ?? null,
      address: item.address ?? null,
    }));
  }

  // Guarda el reporte en internet. Si tarda más de 10 segundos, falla
  async send(report: Report): Promise<void> {
    const url = `${environment.apiUrl}/reports/${report.id}.json`;
    await firstValueFrom(this.http.put(url, report).pipe(timeout(10000)));
  }

  // Borra el reporte de internet
  async remove(id: string): Promise<void> {
    const url = `${environment.apiUrl}/reports/${id}.json`;
    await firstValueFrom(this.http.delete(url).pipe(timeout(10000)));
  }
}
