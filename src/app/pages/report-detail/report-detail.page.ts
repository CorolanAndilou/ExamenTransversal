import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import type { Report } from '../../models/report.model';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { ReportApiService } from '../../services/report-api.service';

@Component({
  selector: 'app-report-detail',
  templateUrl: 'report-detail.page.html',
  styleUrls: ['report-detail.page.scss'],
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class ReportDetailPage {
  private readonly storage = inject(OfflineStorageService);
  private readonly api = inject(ReportApiService);
  private readonly route = inject(ActivatedRoute);

  readonly report = signal<Report | null>(null);
  readonly sending = signal(false);
  readonly sendError = signal('');

  async ionViewWillEnter(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    const reports = await this.storage.load();
    this.report.set(reports.find((report) => report.id === id) ?? null);
  }

  async resend(report: Report): Promise<void> {
    this.sendError.set('');
    this.sending.set(true);
    try {
      const sent = { ...report, synced: true };
      await this.api.send(sent); // el cartero
      await this.storage.update(sent); // el cuaderno
      this.report.set(sent); // la pantalla
    } catch {
      this.sendError.set('No se pudo enviar. Revisa tu conexión e intenta de nuevo.');
    } finally {
      this.sending.set(false);
    }
  }
}
