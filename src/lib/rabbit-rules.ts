export function isRabbitReleased(releaseAt: string | null, now = Date.now()) {
  return releaseAt === null || new Date(releaseAt).getTime() <= now;
}
export function adminSequence(previous: string, key: string) {
  return (previous + key.toLowerCase()).slice(-5);
}
