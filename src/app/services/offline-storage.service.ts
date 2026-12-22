import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

import type { Report } from '../models/report.model';

// Guarda y lee los reportes en el teléfono. Funciona sin internet.
@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  private readonly KEY = 'reports';

  async save(reports: Report[]): Promise<void> {
    await Preferences.set({ key: this.KEY, value: JSON.stringify(reports) });
  }

  async load(): Promise<Report[]> {
    const { value } = await Preferences.get({ key: this.KEY });
    return value ? JSON.parse(value) : [];
  }

  // Cambia un solo reporte y deja los demás igual
  async update(changed: Report): Promise<void> {
    const reports = await this.load();
    await this.save(reports.map((report) => (report.id === changed.id ? changed : report)));
  }

  // Conserva todos los reportes, menos el que tiene ese id
  async remove(id: string): Promise<void> {
    const reports = await this.load();
    await this.save(reports.filter((report) => report.id !== id));
  }
}
