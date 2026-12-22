import { Injectable, inject, signal } from '@angular/core';
import { Network } from '@capacitor/network';

import { MessageService } from './message.service';
import { OfflineStorageService } from './offline-storage.service';
import { ReportSyncService } from './report-sync.service';

// Al abrir la app o volver internet: envía lo pendiente y trae lo nuevo
@Injectable({ providedIn: 'root' })
export class ConnectionService {
  private readonly storage = inject(OfflineStorageService);
  private readonly sync = inject(ReportSyncService);
  private readonly messages = inject(MessageService);

  readonly online = signal(true);

  // Se llama una vez, al abrir la app
  async start(): Promise<void> {
    await Network.addListener('networkStatusChange', (status) => void this.onChange(status.connected));

    const { connected } = await Network.getStatus();
    await this.onChange(connected);
  }

  async onChange(connected: boolean): Promise<void> {
    this.online.set(connected);
    if (!connected) return;

    const reports = await this.storage.load();
    const hasPending = reports.some((report) => !report.synced);

    try {
      if (hasPending) {
        await this.sync.sendPending();
        await this.messages.show('Reportes pendientes enviados');
      }
      await this.sync.refresh(); // trae los reportes de internet
    } catch {
      // Siguen guardados: se intentará la próxima vez que vuelva la conexión
    }
  }
}
