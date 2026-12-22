import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  cloudDoneOutline,
  cloudOfflineOutline,
  createOutline,
  locationOutline,
  pricetagOutline,
  trashOutline,
} from 'ionicons/icons';

import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import type { Report } from '../../models/report.model';
import { CATEGORY_LABELS } from '../../models/report.model';
import { explainError } from '../../services/http-error';
import { MessageService } from '../../services/message.service';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { ReportApiService } from '../../services/report-api.service';

@Component({
  selector: 'app-report-detail',
  templateUrl: 'report-detail.page.html',
  styleUrls: ['report-detail.page.scss'],
  imports: [
    DatePipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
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

  constructor() {
    addIcons({
      calendarOutline,
      cloudDoneOutline,
      cloudOfflineOutline,
      createOutline,
      locationOutline,
      pricetagOutline,
      trashOutline,
    });
  }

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
    } catch (error) {
      this.errorText.set(explainError(error));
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
    } catch (error) {
      this.errorText.set(explainError(error));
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
