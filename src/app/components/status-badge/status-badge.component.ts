import { Component, input } from '@angular/core';
import { IonBadge } from '@ionic/angular';

import type { ReportStatus } from '../../models/report.model';

// Etiqueta de color que muestra el estado de un reporte
@Component({
  selector: 'app-status-badge',
  templateUrl: 'status-badge.component.html',
  styleUrls: ['status-badge.component.scss'],
  imports: [IonBadge],
})
export class StatusBadgeComponent {
  readonly status = input.required<ReportStatus>();
}
