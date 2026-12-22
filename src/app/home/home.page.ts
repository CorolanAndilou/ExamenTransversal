import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonThumbnail,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { Report } from '../models/report.model';
import { OfflineStorageService } from '../services/offline-storage.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonThumbnail,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
})
export class HomePage {
  private readonly storage = inject(OfflineStorageService);

  readonly reports = signal<Report[]>([]);

  // Ionic ejecuta esto cada vez que se entra a la página
  async ionViewWillEnter(): Promise<void> {
    this.reports.set(await this.storage.load());
  }
}
