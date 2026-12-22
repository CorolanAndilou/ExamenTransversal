import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import type { Report } from '../../models/report.model';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { ReportApiService } from '../../services/report-api.service';

import { ReportDetailPage } from './report-detail.page';

const report = (id: string, title: string): Report => ({
  id,
  title,
  description: 'Detalle',
  category: 'bache',
  priority: 'media',
  status: 'pendiente',
  createdAt: '',
  photo: null,
  latitude: null,
  longitude: null,
  synced: false,
});

async function open(id: string): Promise<string> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: ReportApiService, useValue: { send: () => Promise.resolve() } },
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
      {
        provide: OfflineStorageService,
        useValue: { load: () => Promise.resolve([report('1', 'Primero'), report('2', 'Segundo')]) },
      },
    ],
  });
  const fixture = TestBed.createComponent(ReportDetailPage);
  await fixture.componentInstance.ionViewWillEnter();
  fixture.detectChanges();
  return (fixture.nativeElement as HTMLElement).textContent;
}

describe('ReportDetailPage', () => {
  it('muestra el reporte de la dirección', async () => {
    const text = await open('2');
    expect(text).toContain('Segundo');
    expect(text).not.toContain('Primero');
  });

  it('avisa si el reporte no existe', async () => {
    expect(await open('99')).toContain('No encontramos este reporte');
  });

  it('reenvía: si falla sigue pendiente y si resulta queda enviado', async () => {
    localStorage.clear();
    const send = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ReportApiService, useValue: { send } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '2' }) } } },
      ],
    });
    const storage = TestBed.inject(OfflineStorageService);
    await storage.save([report('1', 'Primero'), report('2', 'Segundo')]);
    const fixture = TestBed.createComponent(ReportDetailPage);
    const element = fixture.nativeElement as HTMLElement;
    const page = fixture.componentInstance;
    await page.ionViewWillEnter();
    fixture.detectChanges();
    expect(element.querySelector('ion-content ion-button')).not.toBeNull();

    await page.resend(report('2', 'Segundo'));
    expect(page.sendError()).not.toBe('');
    expect((await storage.load()).map((r) => r.synced)).toEqual([false, false]);

    await page.resend(report('2', 'Segundo'));
    fixture.detectChanges();
    expect(page.sendError()).toBe('');
    expect((await storage.load()).map((r) => r.synced)).toEqual([false, true]);
    expect(element.querySelector('ion-content ion-button')).toBeNull();
  });
});
