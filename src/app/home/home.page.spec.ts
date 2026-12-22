import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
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
      synced: false,
    } as const;
    component.reports.set([
      { ...base, id: '1', title: 'Con foto', photo: 'data:image/png;base64,AA==' },
      { ...base, id: '2', title: 'Sin foto', photo: null },
    ]);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('ion-item').length).toBe(2);
    expect(page.querySelectorAll('ion-thumbnail').length).toBe(1);
  });
});
