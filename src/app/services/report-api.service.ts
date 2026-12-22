import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import type { Report } from '../models/report.model';

// Así llega un reporte desde Firebase, que no guarda los datos vacíos
type ReportDto = Omit<Report, 'photo' | 'latitude' | 'longitude' | 'accuracy' | 'address'> &
  Partial<Pick<Report, 'photo' | 'latitude' | 'longitude' | 'accuracy' | 'address'>>;

@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private readonly http = inject(HttpClient);

  async getAll(): Promise<Report[]> {
    const url = `${environment.apiUrl}/reports.json`;
    const data = await firstValueFrom(this.http.get<Record<string, ReportDto> | null>(url));

    return Object.values(data ?? {}).map((item) => ({
      ...item,
      photo: item.photo ?? null,
      latitude: item.latitude ?? null,
      longitude: item.longitude ?? null,
      accuracy: item.accuracy ?? null,
      address: item.address ?? null,
    }));
  }

  async send(report: Report): Promise<void> {
    const url = `${environment.apiUrl}/reports/${report.id}.json`;
    await firstValueFrom(this.http.put(url, report));
  }

  async remove(id: string): Promise<void> {
    const url = `${environment.apiUrl}/reports/${id}.json`;
    await firstValueFrom(this.http.delete(url));
  }
}
