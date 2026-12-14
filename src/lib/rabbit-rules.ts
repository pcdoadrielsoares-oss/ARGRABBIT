export const RABBIT_MAX_FILE_BYTES = 1024 * 1024 * 1024;
export function isRabbitFileSizeAllowed(bytes: number) {
  return Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= RABBIT_MAX_FILE_BYTES;
}
export function isRabbitReleased(releaseAt: string | null, now = Date.now()) {
  return releaseAt === null || new Date(releaseAt).getTime() <= now;
}
export function adminSequence(previous: string, key: string) {
  return (previous + key.toLowerCase()).slice(-5);
}
