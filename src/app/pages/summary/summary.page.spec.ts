import { TestBed } from '@angular/core/testing';

import { OfflineStorageService } from '../../services/offline-storage.service';

import { SummaryPage } from './summary.page';

describe('SummaryPage', () => {
  it('cuenta el total y los no enviados', async () => {
    const load = (): Promise<unknown> => Promise.resolve([{ synced: true }, { synced: false }, { synced: false }]);
    TestBed.configureTestingModule({ providers: [{ provide: OfflineStorageService, useValue: { load } }] });
    const page = TestBed.createComponent(SummaryPage).componentInstance;
    await page.ionViewWillEnter();
    expect(page.total()).toBe(3);
    expect(page.pending()).toBe(2);
  });
});
