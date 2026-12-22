import { TestBed } from '@angular/core/testing';

import type { Report } from '../models/report.model';

import { ConnectionService } from './connection.service';
import { MessageService } from './message.service';
import { OfflineStorageService } from './offline-storage.service';
import { ReportApiService } from './report-api.service';

const report = (id: string, synced: boolean): Report => ({ id, synced }) as Report;

describe('ConnectionService', () => {
  it('envía solo lo pendiente cuando vuelve internet', async () => {
    localStorage.clear();
    const send = vi.fn().mockRejectedValueOnce(new Error('falla')).mockResolvedValue(undefined);
    const getAll = vi.fn(() => Promise.resolve(storage.reports().filter((r) => r.synced)));
    const show = vi.fn().mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        { provide: ReportApiService, useValue: { send, getAll } },
        { provide: MessageService, useValue: { show } },
      ],
    });
    const connection = TestBed.inject(ConnectionService);
    const storage = TestBed.inject(OfflineStorageService);
    await storage.save([report('1', true), report('2', false), report('3', false)]);

    await connection.onChange(false);
    expect(connection.online()).toBe(false);
    expect(send).not.toHaveBeenCalled();

    await connection.onChange(true); // falla: nada se pierde
    expect(show).not.toHaveBeenCalled();
    expect(storage.reports().map((r) => r.synced)).toEqual([true, false, false]);

    send.mockClear();
    await connection.onChange(true);
    expect(send.mock.calls.map(([sent]) => (sent as Report).id)).toEqual(['2', '3']);
    expect(storage.reports().every((r) => r.synced)).toBe(true);
    expect(show).toHaveBeenCalledTimes(1);

    getAll.mockResolvedValueOnce([report('9', true)]);
    await connection.onChange(true); // ya no queda nada: solo trae lo nuevo
    expect(storage.reports().map((r) => r.id)).toEqual(['9']);
    expect(send).toHaveBeenCalledTimes(2);
  });
});
