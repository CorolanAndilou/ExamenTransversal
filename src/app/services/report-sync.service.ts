import { Injectable, inject, signal } from '@angular/core';

import type { Report } from '../models/report.model';

import { OfflineStorageService } from './offline-storage.service';
import { ReportApiService } from './report-api.service';

// Pone de acuerdo al teléfono con internet
@Injectable({ providedIn: 'root' })
export class ReportSyncService {
  private readonly api = inject(ReportApiService);
  private readonly storage = inject(OfflineStorageService);

  // true mientras se esperan los reportes de internet
  readonly loading = signal(false);

  // Trae los reportes de internet sin perder los que aún no se envían
  async refresh(): Promise<Report[]> {
    this.loading.set(true);
    try {
      const online = await this.api.getAll();
      const saved = await this.storage.load();

      const pending = saved.filter((report) => !report.synced);
      const others = online.filter((report) => !pending.some((item) => item.id === report.id));

      const reports = [...others, ...pending];
      await this.storage.save(reports);
      return reports;
    } finally {
      this.loading.set(false);
    }
  }

  async sendPending(): Promise<void> {
    const saved = await this.storage.load();
    const pending = saved.filter((report) => !report.synced);

    for (const report of pending) {
      const sent = { ...report, synced: true };
      await this.api.send(sent);
      await this.storage.update(sent);
    }
  }
}
