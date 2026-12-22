import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

import type { Report } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  private readonly KEY = 'reports';

  readonly reports = signal<Report[]>([]);

  async save(reports: Report[]): Promise<void> {
    await Preferences.set({ key: this.KEY, value: JSON.stringify(reports) });
    this.reports.set(reports);
  }

  async load(): Promise<Report[]> {
    const { value } = await Preferences.get({ key: this.KEY });
    const reports: Report[] = value ? JSON.parse(value) : [];
    this.reports.set(reports);
    return reports;
  }

  async update(changed: Report): Promise<void> {
    const reports = await this.load();
    await this.save(reports.map((report) => (report.id === changed.id ? changed : report)));
  }

  async remove(id: string): Promise<void> {
    const reports = await this.load();
    await this.save(reports.filter((report) => report.id !== id));
  }
}
