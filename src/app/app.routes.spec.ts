import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { ConnectionService } from './services/connection.service';
import { OfflineStorageService } from './services/offline-storage.service';
import { ReportApiService } from './services/report-api.service';

describe('rutas', () => {
  it('abre cada pestaña y el detalle', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideIonicAngular(),
        provideRouter(routes),
        { provide: OfflineStorageService, useValue: { load: () => Promise.resolve([]), reports: signal([]) } },
        { provide: ConnectionService, useValue: { start: () => Promise.resolve(), online: signal(true) } },
        { provide: ReportApiService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/');
    expect(router.url).toBe('/tabs/home');

    for (const [url, tag] of [
      ['/tabs/home', 'app-home'],
      ['/tabs/home/reporte/1', 'app-report-detail'],
      ['/tabs/home/editar/1', 'app-report-form'],
      ['/tabs/nuevo', 'app-report-form'],
      ['/tabs/resumen', 'app-summary'],
    ]) {
      await router.navigateByUrl(url);
      fixture.detectChanges();
      expect(element.querySelector(tag), url).not.toBeNull();
    }
  });
});
