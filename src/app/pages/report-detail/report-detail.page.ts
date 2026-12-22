import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import type { Report } from '../../models/report.model';
import { CATEGORY_LABELS } from '../../models/report.model';
import { MessageService } from '../../services/message.service';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { ReportApiService } from '../../services/report-api.service';

@Component({
  selector: 'app-report-detail',
  templateUrl: 'report-detail.page.html',
  styleUrls: ['report-detail.page.scss'],
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    RouterLink,
    StatusBadgeComponent,
  ],
})
export class ReportDetailPage {
  private readonly storage = inject(OfflineStorageService);
  private readonly api = inject(ReportApiService);
  private readonly alerts = inject(AlertController);
  private readonly messages = inject(MessageService);
  private readonly nav = inject(NavController);
  private readonly route = inject(ActivatedRoute);

  readonly labels = CATEGORY_LABELS;
  readonly report = signal<Report | null>(null);
  readonly sending = signal(false);
  readonly deleting = signal(false);
  readonly errorText = signal('');

  async ionViewWillEnter(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    const reports = await this.storage.load();
    this.report.set(reports.find((report) => report.id === id) ?? null);
  }

  async resend(report: Report): Promise<void> {
    this.errorText.set('');
    this.sending.set(true);
    try {
      const sent = { ...report, synced: true };
      await this.api.send(sent);
      await this.storage.update(sent);
      this.report.set(sent);
      await this.messages.show('Reporte enviado');
    } catch {
      this.errorText.set('No se pudo enviar. Revisa tu conexión e intenta de nuevo.');
    } finally {
      this.sending.set(false);
    }
  }

  async remove(report: Report): Promise<void> {
    if (!(await this.confirmRemove())) return;

    this.errorText.set('');
    this.deleting.set(true);
    try {
      await this.api.remove(report.id); // internet
      await this.storage.remove(report.id); // teléfono
      await this.nav.navigateBack('/tabs/home');
      await this.messages.show('Reporte eliminado');
    } catch {
      this.errorText.set('No se pudo eliminar. Revisa tu conexión e intenta de nuevo.');
    } finally {
      this.deleting.set(false);
    }
  }
  
  private async confirmRemove(): Promise<boolean> {
    const alert = await this.alerts.create({
      header: '¿Eliminar este reporte?',
      message: 'No podrás recuperarlo.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'destructive';
  }
}
