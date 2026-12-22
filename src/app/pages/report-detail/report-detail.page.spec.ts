import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AlertController, NavController } from '@ionic/angular';

import type { Report } from '../../models/report.model';
import { MessageService } from '../../services/message.service';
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
  accuracy: null,
  address: null,
  synced: false,
});

async function open(id: string): Promise<string> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: MessageService, useValue: { show: () => Promise.resolve() } },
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
        { provide: MessageService, useValue: { show: () => Promise.resolve() } },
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
    expect(element.textContent).toContain('Reenviar');

    await page.resend(report('2', 'Segundo'));
    expect(page.errorText()).not.toBe('');
    expect((await storage.load()).map((r) => r.synced)).toEqual([false, false]);

    await page.resend(report('2', 'Segundo'));
    fixture.detectChanges();
    expect(page.errorText()).toBe('');
    expect((await storage.load()).map((r) => r.synced)).toEqual([false, true]);
    expect(element.textContent).not.toContain('Reenviar');
  });

  it('elimina solo si se confirma, y conserva el reporte si falla internet', async () => {
    localStorage.clear();
    const onDidDismiss = vi.fn().mockResolvedValueOnce({ role: 'cancel' }).mockResolvedValue({ role: 'destructive' });
    const remove = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValue(undefined);
    const navigateBack = vi.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: MessageService, useValue: { show: () => Promise.resolve() } },
        { provide: ReportApiService, useValue: { remove } },
        { provide: NavController, useValue: { navigateBack } },
        {
          provide: AlertController,
          useValue: { create: () => Promise.resolve({ present: () => Promise.resolve(), onDidDismiss }) },
        },
      ],
    });
    const storage = TestBed.inject(OfflineStorageService);
    const sent = { ...report('1', 'Enviado'), synced: true };
    const pending = report('2', 'Sin enviar');
    await storage.save([sent, pending]);
    const page = TestBed.createComponent(ReportDetailPage).componentInstance;

    await page.remove(sent); // cancela
    expect(remove).not.toHaveBeenCalled();
    expect((await storage.load()).length).toBe(2);

    await page.remove(sent); // confirma, sin red
    expect(page.errorText()).not.toBe('');
    expect((await storage.load()).length).toBe(2);
    expect(navigateBack).not.toHaveBeenCalled();

    await page.remove(sent); // confirma, con red
    expect((await storage.load()).map((r) => r.id)).toEqual(['2']);
    expect(navigateBack).toHaveBeenCalledWith('/tabs/home');

    await page.remove(pending); // también borra una posible copia en internet
    expect(remove).toHaveBeenLastCalledWith('2');
    expect(await storage.load()).toEqual([]);
  });
});
