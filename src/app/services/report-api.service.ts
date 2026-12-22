import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { environment } from '../../environments/environment';
import type { Report } from '../models/report.model';

// Habla con la base de datos en internet (Firebase, por REST)
@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private readonly http = inject(HttpClient);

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
