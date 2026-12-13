import type { DesktopIconName } from "@/components/desktop-icons";
import tapeVideo from "@/assets/fita_vhs_neve.mp4.asset.json";
import tapePoster from "@/assets/incidente_1942_capa.jpg.asset.json";

/** A file listed inside an app's folder view. */
export type DesktopFile = {
  name: string;
  kind: "video";
  src: string;
  poster: string;
  bytes: number;
};

export type DesktopApp = {
  id: DesktopIconName;
  name: string;
  locked: boolean;
  /** Local date (yyyy-mm-dd) the app opens; absent means it never opens on its own. */
  releaseDate?: string;
  /** Files the app's folder view lists; only what is listed exists. */
  files?: DesktopFile[];
};

export const desktopApps: DesktopApp[] = [
  { id: "rabbit", name: "Rabbit Verse", locked: false },
  { id: "gallery", name: "Galeria", locked: true },
  { id: "projects", name: "Projetos", locked: true },
  { id: "camera", name: "Câmera", locked: true },
  {
    id: "incidente",
    name: "Incidente 1942",
    locked: true,
    releaseDate: "2026-12-15",
    files: [
      {
        name: "incidente_1942.avi",
        kind: "video",
        src: tapeVideo.url,
        poster: tapePoster.url,
        bytes: tapeVideo.size,
      },
    ],
  },
];

/** The one availability rule shared by shortcuts, the Start menu and windows. */
export function isAppAvailable(app: DesktopApp, now = new Date()): boolean {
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

/** File size in the megabytes a Windows 95 status bar shows. */
export function fileSizeLabel(bytes: number): string {
  return `${(bytes / 1048576).toFixed(1).replace(".", ",")} MB`;
}
