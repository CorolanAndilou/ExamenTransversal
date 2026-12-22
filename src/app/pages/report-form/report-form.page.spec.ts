import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';

import type { Report } from '../../models/report.model';
import { LocationInfoService } from '../../services/location-info.service';
import { MessageService } from '../../services/message.service';
import { OfflineStorageService } from '../../services/offline-storage.service';
import { PeripheralsService } from '../../services/peripherals.service';
import { ReportApiService } from '../../services/report-api.service';

import { ReportFormPage } from './report-form.page';

describe('ReportFormPage', () => {
  const getAddress = vi.fn().mockResolvedValue('Agustinas, Santiago');
  const vibrate = vi.fn().mockResolvedValue(undefined);
  const show = vi.fn().mockResolvedValue(undefined);
  it('valida y guarda un reporte', async () => {
    localStorage.clear();
    const navigateBack = vi.fn().mockResolvedValue(true);
    const send = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('sin red'));
    const takePhoto = vi
      .fn()
      .mockResolvedValueOnce('data:foto')
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error('sin permiso'));
    const getLocation = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin permiso'))
      .mockResolvedValueOnce({ latitude: -33.4, longitude: -70.6, accuracy: 12 });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LocationInfoService, useValue: { getAddress } },
        { provide: MessageService, useValue: { show } },
        { provide: NavController, useValue: { navigateBack } },
        { provide: ReportApiService, useValue: { send } },
        { provide: PeripheralsService, useValue: { takePhoto, getLocation, vibrate } },
      ],
    });
    const fixture = TestBed.createComponent(ReportFormPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    expect(page.form.invalid).toBe(true);

    expect(page.form.getRawValue()).toMatchObject({ priority: 'media', status: 'pendiente' });
    page.form.patchValue({ title: 'Poste apagado', description: 'Sin luz', category: 'luminaria', priority: 'alta' });
    expect(page.form.valid).toBe(true);

    await page.takePhoto();
    expect(page.photo()).toBe('data:foto');
    await page.takePhoto(); // cancelar conserva la foto anterior
    expect(page.photo()).toBe('data:foto');
    expect(page.photoError()).toBe('');
    await page.takePhoto();
    expect(page.photoError()).not.toBe('');

    page.removePhoto();
    expect(page.photo()).toBeNull();
    page.photo.set('data:foto');

    await page.getLocation();
    expect(page.locationError()).not.toBe('');
    expect(page.location()).toBeNull();
    expect(page.locating()).toBe(false);
    await page.getLocation();
    expect(page.locationError()).toBe('');

    expect(page.address()).toBe('Agustinas, Santiago');

    // Si falla la API de direcciones, quedan las coordenadas
    getLocation.mockResolvedValueOnce({ latitude: -33.4, longitude: -70.6, accuracy: 12 });
    getAddress.mockRejectedValueOnce(new Error('sin red'));
    await page.getLocation();
    expect(page.location()).not.toBeNull();
    expect(page.address()).toBeNull();
    expect(page.locationError()).toBe('');

    page.removeLocation();
    expect(page.location()).toBeNull();
    page.location.set({ latitude: -33.4, longitude: -70.6, accuracy: 12 });

    await page.save();

    const saved = await TestBed.inject(OfflineStorageService).load();
    expect(saved.length).toBe(1);
    expect(saved[0]).toMatchObject({
      title: 'Poste apagado',
      category: 'luminaria',
      priority: 'alta',
      status: 'pendiente',
      synced: true,
      photo: 'data:foto',
    });
    expect(navigateBack).toHaveBeenCalledWith('/tabs/home');
    expect(page.photo()).toBeNull();
    expect(page.location()).toBeNull();
    expect(page.form.getRawValue().title).toBe('');

    // Sin red: se conserva en el teléfono como no enviado
    page.form.patchValue({ title: 'Sin conexión', description: 'x' });
    await page.save();
    const all = await TestBed.inject(OfflineStorageService).load();
    expect(all.map((r) => r.synced)).toEqual([true, false]);
    expect(vibrate).toHaveBeenCalledTimes(2); // vibra con y sin internet
    expect(show.mock.calls).toEqual([['Reporte enviado'], ['Guardado en el teléfono, sin enviar']]);
    expect(page.sending()).toBe(false);
  });

  it('edita el mismo reporte sin crear otro', async () => {
    localStorage.clear();
    const old: Report = {
      id: '5',
      title: 'Título viejo',
      description: 'Igual',
      category: 'fuga-agua',
      priority: 'alta',
      status: 'en-revision',
      createdAt: 'ayer',
      photo: 'data:foto',
      latitude: -33,
      longitude: -70,
      accuracy: 12,
      address: 'Agustinas, Santiago',
      synced: true,
    };
    const send = vi.fn().mockRejectedValueOnce(new Error('sin red')).mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LocationInfoService, useValue: { getAddress } },
        { provide: MessageService, useValue: { show } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '5' }) } } },
        { provide: NavController, useValue: { navigateBack: () => Promise.resolve(true) } },
        { provide: ReportApiService, useValue: { send } },
        { provide: PeripheralsService, useValue: { vibrate } },
      ],
    });
    const storage = TestBed.inject(OfflineStorageService);
    await storage.save([old, { ...old, id: '6' }]);

    const edit = async (title: string): Promise<void> => {
      const page = TestBed.createComponent(ReportFormPage).componentInstance;
      await page.ionViewWillEnter();
      expect(page.form.getRawValue().category).toBe('fuga-agua');
      page.form.patchValue({ title, status: 'resuelto' });
      await page.save();
    };

    await edit('Sin red'); // queda pendiente de envío
    expect(await storage.load()).toEqual([
      { ...old, title: 'Sin red', status: 'resuelto', synced: false },
      { ...old, id: '6' },
    ]);

    await edit('Con red');
    expect(await storage.load()).toEqual([
      { ...old, title: 'Con red', status: 'resuelto' },
      { ...old, id: '6' },
    ]);
  });
});
