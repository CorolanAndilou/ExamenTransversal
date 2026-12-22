import { Injectable, signal } from '@angular/core';

import type { ReportStatus } from '../models/report.model';

export type StatusFilter = ReportStatus | 'todos';

@Injectable({ providedIn: 'root' })
export class ReportFilterService {
  readonly status = signal<StatusFilter>('todos');
}
