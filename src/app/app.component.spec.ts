import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { ConnectionService } from './services/connection.service';

describe('AppComponent', () => {
  it('should create the app', async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        { provide: ConnectionService, useValue: { start: () => Promise.resolve(), online: signal(true) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();

    // Espera a que Ionic termine de cargar sus piezas antes de cerrar la prueba
    await new Promise((resolve) => setTimeout(resolve, 500));
  });
});
