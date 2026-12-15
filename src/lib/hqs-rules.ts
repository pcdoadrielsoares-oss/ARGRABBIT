export const NATAL_RELEASE_AT = '2026-12-25T03:00:00.000Z';

/** Release at Brasília midnight, independent of the visitor's timezone. */
export function isHqReleased(releaseAt: string, now = Date.now()) {
  return now >= Date.parse(releaseAt);
}