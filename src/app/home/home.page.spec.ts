import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { RefresherCustomEvent } from '@ionic/angular';

import { ConnectionService } from '../services/connection.service';
import { MessageService } from '../services/message.service';
import { ReportFilterService } from '../services/report-filter.service';
import { ReportSyncService } from '../services/report-sync.service';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  const refresh = vi.fn();
  const loading = signal(false);
  const show = vi.fn().mockResolvedValue(undefined);

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ReportSyncService, useValue: { refresh, loading } },
        { provide: ConnectionService, useValue: { start: () => Promise.resolve(), online: signal(true) } },
        { provide: MessageService, useValue: { show } },
      ],
    });
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra la miniatura solo si hay foto', () => {
    const base = {
      description: '',
      category: 'bache',
      priority: 'media',
      status: 'pendiente',
      createdAt: '',
      latitude: null,
      longitude: null,
      accuracy: null,
      address: null,
      synced: false,
    } as const;
    component.reports.set([
      { ...base, id: '1', title: 'Con foto', photo: 'data:image/png;base64,AA==' },
      { ...base, id: '2', title: 'Sin foto', photo: null },
    ]);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('ion-card').length).toBe(2);
    expect(page.querySelectorAll('ion-card img').length).toBe(1);
  });

  it('busca por texto, filtra por estado y permite limpiar', () => {
    const base = {
      description: '',
      category: 'luminaria',
      priority: 'media',
      createdAt: '',
      photo: null,
      latitude: null,
      longitude: null,
      accuracy: null,
      address: null,
      synced: true,
    } as const;
    component.reports.set([
      { ...base, id: '1', title: 'Bache grande', status: 'pendiente' },
      { ...base, id: '2', title: 'Bache chico', status: 'resuelto' },
      { ...base, id: '3', title: 'Poste', description: 'sin luz', status: 'pendiente' },
    ]);
    const ids = (): string[] => component.visible().map((report) => report.id);
    expect(ids()).toEqual(['1', '2', '3']);

    component.onSearch(new CustomEvent('ionInput', { detail: { value: ' BACHE ' } }));
    expect(ids()).toEqual(['1', '2']);
    component.onStatus(new CustomEvent('ionChange', { detail: { value: 'pendiente' } }));
    expect(ids()).toEqual(['1']);
    component.onSearch(new CustomEvent('ionInput', { detail: { value: 'xyz' } }));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No encontramos reportes');

    component.clearFilters();
    component.onSearch(new CustomEvent('ionInput', { detail: { value: 'luminaria' } }));
    expect(ids()).toEqual(['1', '2', '3']);

    component.onSearch(new CustomEvent('ionInput', { detail: { value: 'Resuelto' } }));
    expect(ids()).toEqual(['2']);
    component.onSearch(new CustomEvent('ionInput', { detail: { value: 'pendiente' } }));
    expect(ids()).toEqual(['1', '3']);

    component.clearFilters();
    expect(ids()).toEqual(['1', '2', '3']);
  });

  it('obedece el filtro elegido en el menú', () => {
    TestBed.inject(ReportFilterService).status.set('resuelto');
    expect(component.status()).toBe('resuelto');
  });

  it('al deslizar actualiza, y sin conexión conserva lo que había', async () => {
    const complete = vi.fn().mockResolvedValue(undefined);
    const event = { target: { complete } } as unknown as RefresherCustomEvent;
    refresh.mockResolvedValueOnce([{ id: '1' }]).mockRejectedValueOnce(new Error('sin red'));

    await component.refresh(event);
    expect(component.reports().length).toBe(1);

    await component.refresh(event);
    expect(component.reports().length).toBe(1);
    expect(show).toHaveBeenLastCalledWith('Sin conexión. Mostramos lo guardado');
    expect(complete).toHaveBeenCalledTimes(2);
  });

  it('muestra la carga mientras llegan los reportes', () => {
    const element = fixture.nativeElement as HTMLElement;
    loading.set(true);
    fixture.detectChanges();
    expect(element.querySelectorAll('ion-skeleton-text').length).toBeGreaterThan(0);
    expect(element.textContent).not.toContain('Todavía no hay reportes');

    loading.set(false);
    fixture.detectChanges();
    expect(element.textContent).toContain('Todavía no hay reportes');
  });
});
