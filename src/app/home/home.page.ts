import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { RefresherCustomEvent } from '@ionic/angular';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, imageOutline } from 'ionicons/icons';

import { StatusBadgeComponent } from '../components/status-badge/status-badge.component';
import { CATEGORY_LABELS, STATUS_LABELS } from '../models/report.model';
import { ConnectionService } from '../services/connection.service';
import { MessageService } from '../services/message.service';
import { OfflineStorageService } from '../services/offline-storage.service';
import type { StatusFilter } from '../services/report-filter.service';
import { ReportFilterService } from '../services/report-filter.service';
import { ReportSyncService } from '../services/report-sync.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    DatePipe,
    IonButton,
    IonButtons,
    IonCard,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonLabel,
    IonMenuButton,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
    RouterLink,
    StatusBadgeComponent,
  ],
})
export class HomePage {
  private readonly storage = inject(OfflineStorageService);
  private readonly sync = inject(ReportSyncService);
  private readonly messages = inject(MessageService);

  readonly labels = CATEGORY_LABELS;
  readonly statusLabels = STATUS_LABELS;

  readonly reports = this.storage.reports;
  readonly online = inject(ConnectionService).online;
  readonly loading = this.sync.loading;
  readonly search = signal('');
  readonly status = inject(ReportFilterService).status;

  readonly visible = computed(() => {
    const text = this.search().trim().toLowerCase();
    const status = this.status();

    return this.reports().filter((report) => {
      const matchesText = [
        report.title,
        report.description,
        this.labels[report.category],
        this.statusLabels[report.status],
        report.status,
      ]
        .join(' ')
        .toLowerCase()
        .includes(text);
      const matchesStatus = status === 'todos' || report.status === status;
      return matchesText && matchesStatus;
    });
  });

  constructor() {
    addIcons({ addOutline, imageOutline });
  }

  async ionViewWillEnter(): Promise<void> {
    this.reports.set(await this.storage.load());
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      this.reports.set(await this.sync.refresh());
      await this.messages.show('Lista actualizada');
    } catch {
      await this.messages.show('Sin conexión. Mostramos lo guardado');
    } finally {
      await event.target.complete();
    }
  }

  onSearch(event: CustomEvent): void {
    this.search.set((event.detail as { value?: string | null }).value ?? '');
  }

  onStatus(event: CustomEvent): void {
    this.status.set((event.detail as { value: StatusFilter }).value);
  }

  clearFilters(): void {
    this.search.set('');
    this.status.set('todos');
  }
}
