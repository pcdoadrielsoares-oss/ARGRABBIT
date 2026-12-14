import { describe, expect, it } from 'vitest';
import { adminSequence, isRabbitFileSizeAllowed, isRabbitReleased } from '@/lib/rabbit-rules';
import { desktopApps, isAppAvailable } from '@/lib/desktop-apps';
describe('Rabbit Verse', () => {
  it('accepts files above the previous 20 MB limit through exactly 1 GB', () => {
    expect(isRabbitFileSizeAllowed(21 * 1024 * 1024)).toBe(true);
    expect(isRabbitFileSizeAllowed(1024 * 1024 * 1024)).toBe(true);
  });
  it('rejects files larger than 1 GB', () => {
    expect(isRabbitFileSizeAllowed(1024 * 1024 * 1024 + 1)).toBe(false);
  });
  it('is available to everyone immediately', () => {
    const app = desktopApps.find(app => app.id === 'rabbit');
    expect(app).toBeDefined();
    expect(isAppAvailable(app!)).toBe(true);
  });
  it('releases files without a date immediately', () => expect(isRabbitReleased(null)).toBe(true));
  it('hides files before the scheduled Brasília day', () => expect(isRabbitReleased('2026-12-15T03:00:00.000Z', Date.parse('2026-12-15T02:59:59Z'))).toBe(false));
  it('releases files at midnight Brasília', () => expect(isRabbitReleased('2026-12-15T03:00:00.000Z', Date.parse('2026-12-15T03:00:00Z'))).toBe(true));
  it('recognizes typing Admin anywhere outside text fields', () => {
    let sequence = '';
    for (const key of 'xyzAdmin') sequence = adminSequence(sequence, key);
    expect(sequence).toBe('admin');
  });
});
