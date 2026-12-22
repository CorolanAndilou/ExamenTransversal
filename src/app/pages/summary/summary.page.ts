import { Component, inject, signal } from '@angular/core';
import { IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular';

import { OfflineStorageService } from '../../services/offline-storage.service';

@Component({
  selector: 'app-summary',
  templateUrl: 'summary.page.html',
  imports: [IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
})
export class SummaryPage {
  private readonly storage = inject(OfflineStorageService);

  readonly total = signal(0);
  readonly pending = signal(0);

  async ionViewWillEnter(): Promise<void> {
    const reports = await this.storage.load();
    this.total.set(reports.length);
    this.pending.set(reports.filter((report) => !report.synced).length);
  }
}
