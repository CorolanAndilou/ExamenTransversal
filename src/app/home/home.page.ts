import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline } from 'ionicons/icons';

import { StatusBadgeComponent } from '../components/status-badge/status-badge.component';
import type { Report, ReportStatus } from '../models/report.model';
import { CATEGORY_LABELS } from '../models/report.model';
import { OfflineStorageService } from '../services/offline-storage.service';

type StatusFilter = ReportStatus | 'todos';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonButton,
    IonCard,
    IonContent,
    IonHeader,
    IonIcon,
    IonLabel,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
    RouterLink,
    StatusBadgeComponent,
  ],
})
export class HomePage {
  private readonly storage = inject(OfflineStorageService);

  readonly labels = CATEGORY_LABELS;

  readonly reports = signal<Report[]>([]);
  readonly search = signal('');
  readonly status = signal<StatusFilter>('todos');

  // Los reportes que se muestran.
  readonly visible = computed(() => {
    const text = this.search().trim().toLowerCase();
    const status = this.status();

    return this.reports().filter((report) => {
      const matchesText = `${report.title} ${report.description} ${this.labels[report.category]}`.toLowerCase().includes(text);
      const matchesStatus = status === 'todos' || report.status === status;
      return matchesText && matchesStatus;
    });
  });

  constructor() {
    addIcons({ imageOutline });
  }

  // Ionic ejecuta esto cada vez que se entra a la página
  async ionViewWillEnter(): Promise<void> {
    this.reports.set(await this.storage.load());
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
