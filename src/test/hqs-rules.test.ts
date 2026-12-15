import { describe, expect, it } from 'vitest';
import { NATAL_RELEASE_AT, isHqReleased } from '@/lib/hqs-rules';
import { desktopApps, isAppAvailable } from '@/lib/desktop-apps';

describe('HQS', () => {
  it('replaces Rabbit Verse with a publicly available HQS app', () => {
    const app = desktopApps.find(item => item.name === 'HQS');
    expect(app).toBeDefined();
    expect(isAppAvailable(app!, new Date('2026-12-15T20:13:00Z'))).toBe(true);
    expect(desktopApps.some(item => item.name === 'Rabbit Verse')).toBe(false);
  });
  it('keeps the Christmas HQ locked until Brasília midnight on 25/12/2026', () => {
    expect(isHqReleased(NATAL_RELEASE_AT, Date.parse('2026-12-25T02:59:59.999Z'))).toBe(false);
  });
  it('releases the Christmas HQ exactly at Brasília midnight on 25/12/2026', () => {
    expect(isHqReleased(NATAL_RELEASE_AT, Date.parse('2026-12-25T03:00:00.000Z'))).toBe(true);
  });
});