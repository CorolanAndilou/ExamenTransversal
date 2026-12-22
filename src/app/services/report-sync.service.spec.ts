import { TestBed } from '@angular/core/testing';

import type { Report } from '../models/report.model';

import { OfflineStorageService } from './offline-storage.service';
import { ReportApiService } from './report-api.service';
import { ReportSyncService } from './report-sync.service';

const report = (id: string, title: string, synced: boolean): Report => ({ id, title, synced }) as Report;

describe('ReportSyncService', () => {
  let getAll: ReturnType<typeof vi.fn>;
  let storage: OfflineStorageService;

  beforeEach(async () => {
    localStorage.clear();
    getAll = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: ReportApiService, useValue: { getAll } }] });
    storage = TestBed.inject(OfflineStorageService);
    await storage.save([
      report('1', 'Borrado en internet', true),
      report('2', 'Editado sin red', false),
      report('3', 'Nuevo sin red', false),
    ]);
  });

  it('trae lo de internet y conserva lo pendiente', async () => {
    getAll.mockResolvedValue([report('2', 'Versión antigua', true), report('4', 'De otra persona', true)]);
    const result = await TestBed.inject(ReportSyncService).refresh();
    expect(result.map((r) => r.title)).toEqual(['De otra persona', 'Editado sin red', 'Nuevo sin red']);
    expect(await storage.load()).toEqual(result);
  });

  it('sin conexión no cambia lo guardado', async () => {
    getAll.mockRejectedValue(new Error('sin red'));
    await expect(TestBed.inject(ReportSyncService).refresh()).rejects.toThrow();
    expect((await storage.load()).length).toBe(3);
    expect(TestBed.inject(ReportSyncService).loading()).toBe(false);
  });
});
