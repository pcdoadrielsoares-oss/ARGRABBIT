import type { DesktopIconName } from "@/components/desktop-icons";

export type DesktopApp = {
  id: DesktopIconName;
  name: string;
  locked: boolean;
  /** Local date (yyyy-mm-dd) the app opens; absent means it never opens on its own. */
  releaseDate?: string;
};

export const desktopApps: DesktopApp[] = [
  { id: "gallery", name: "Galeria", locked: true },
  { id: "projects", name: "Projetos", locked: true },
  { id: "camera", name: "Câmera", locked: true },
  { id: "incidente", name: "Incidente 1942", locked: true, releaseDate: "2026-12-15" },
];

/** The one availability rule shared by shortcuts, the Start menu and windows. */
export function isAppAvailable(app: DesktopApp, now: Date = new Date()): boolean {
  if (!app.releaseDate) return !app.locked;
  const parts = app.releaseDate.split("-");
  const release = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return now.getTime() >= release.getTime();
}

/** Release date as shown to the user, or null when the app has none. */
export function releaseDateLabel(app: DesktopApp): string | null {
  if (!app.releaseDate) return null;
  const [year, month, day] = app.releaseDate.split("-");
  if (!year || !month || !day) return null;
  return `${day}/${month}/${year}`;
}
