import { TestBed } from '@angular/core/testing';

import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  it.each([
    ['pendiente', 'Pendiente'],
    ['en-revision', 'En revisión'],
    ['resuelto', 'Resuelto'],
  ])('muestra %s como %s', (status, text) => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent.trim()).toBe(text);
  });
});
